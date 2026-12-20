import { useEffect, useRef, useState } from 'react'
import { firebaseConfig } from './firebase-public'
import { dataSchema, type AppData } from './model'
import { useApp } from './ui'

const collection='opolabProgressV1'
const enc=new TextEncoder()
const b64=(b:Uint8Array)=>{let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)}
const bytes=(s:string)=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
async function keyFor(pass:string,salt:Uint8Array<ArrayBuffer>) {
  const raw=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey'])
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},raw,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function seal(data:AppData,pass:string) {
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
  const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},await keyFor(pass,salt),enc.encode(JSON.stringify(data)))
  return JSON.stringify({v:1,salt:b64(salt),iv:b64(iv),cipher:b64(new Uint8Array(cipher))})
}
async function unseal(box:string,pass:string) {
  const p=JSON.parse(box)
  if(p.v!==1)throw new Error('Formato de copia desconocido.')
  const salt=bytes(p.salt),iv=bytes(p.iv)
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv},await keyFor(pass,salt),bytes(p.cipher))
  return dataSchema.parse(JSON.parse(new TextDecoder().decode(plain)))
}
let services:Promise<any>|undefined
function firebase() {
  if(!services)services=(async()=>{
    const root='https://www.gstatic.com/firebasejs/13.4.0/'
    const [app,auth,fs]=await Promise.all([
      import(/* @vite-ignore */ root+'firebase-app.js'),
      import(/* @vite-ignore */ root+'firebase-auth.js'),
      import(/* @vite-ignore */ root+'firebase-firestore.js')
    ])
    const instance=app.initializeApp(firebaseConfig,'opolab')
    return {auth,fs,login:auth.getAuth(instance),db:fs.getFirestore(instance)}
  })().catch(e=>{services=undefined;throw e})
  return services
}
export function FirebaseSync() {
  const {data,replace,notify}=useApp()
  const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[pass,setPass]=useState('')
  const [connected,setConnected]=useState(false),[busy,setBusy]=useState(false),[status,setStatus]=useState('Sin conectar')
  const [conflict,setConflict]=useState<AppData|null>(null)
  const current=useRef(data),session=useRef<{s:any;uid:string;pass:string;box:string|null;fingerprint:string}|null>(null),lock=useRef(false)
  current.current=data
  const fingerprint=(d:AppData)=>JSON.stringify(d)
  async function sync(choice?:'local'|'cloud') {
    const state=session.current
    if(!state||lock.current)return
    lock.current=true;setBusy(true)
    try {
      const {s,uid,pass}=state, ref=s.fs.doc(s.db,collection,uid), snap=await s.fs.getDoc(ref)
      const remote:string|null=snap.exists()?snap.data().box:null
      const local=current.current, fp=fingerprint(local), changed=fp!==state.fingerprint
      if(choice==='cloud'&&remote) {
        const restored=await unseal(remote,pass)
        state.box=remote;state.fingerprint=fingerprint(restored);current.current=restored;replace(restored);setConflict(null);setStatus('Progreso de la nube restaurado');return
      }
      if(remote!==state.box && remote && choice!=='local') {
        const restored=await unseal(remote,pass)
        if(changed) {setConflict(restored);setStatus('Hay cambios en ambos dispositivos');return}
        state.box=remote;state.fingerprint=fingerprint(restored);current.current=restored;replace(restored);setStatus('Actualizado desde la nube');return
      }
      if(!remote||changed||choice==='local') {
        const box=await seal(local,pass)
        if(enc.encode(box).length>950000)throw new Error('La copia supera el límite de la nube. Exporta una copia local y reduce los archivos adjuntos.')
        await s.fs.runTransaction(s.db,async(tx:any)=>{
          const latest=await tx.get(ref), value=latest.exists()?latest.data().box:null
          if(value!==remote)throw new Error('La nube cambió durante la sincronización. Reintenta.')
          tx.set(ref,{box,updatedAt:s.fs.serverTimestamp()})
        })
        state.box=box;state.fingerprint=fp
      }
      setConflict(null);setStatus('Sincronizado')
    }catch(e){setStatus(e instanceof Error && e.message.includes('límite')?e.message:'No se pudo sincronizar. Comprueba la conexión, el cifrado y los permisos de la nube.');notify(String(e).includes('OperationError')?'La frase de cifrado no coincide.':'Sincronización pendiente.')}
    finally{lock.current=false;setBusy(false)}
  }
  async function connect(create:boolean) {
    if(!globalThis.crypto?.subtle){setStatus('La sincronización requiere HTTPS o localhost.');return}
    if(pass.length<8){setStatus('La frase de cifrado debe tener al menos ocho caracteres.');return}
    setBusy(true)
    try {
      const s=await firebase()
      const auth= create?await s.auth.createUserWithEmailAndPassword(s.login,email,password):await s.auth.signInWithEmailAndPassword(s.login,email,password)
      const ref=s.fs.doc(s.db,collection,auth.user.uid),snap=await s.fs.getDoc(ref)
      const remote:string|null=snap.exists()?snap.data().box:null
      session.current={s,uid:auth.user.uid,pass,box:remote,fingerprint:fingerprint(current.current)}
      setPassword('');setConnected(true);setStatus('Cuenta conectada')
      if(remote) {const restored=await unseal(remote,pass);if(fingerprint(restored)!==fingerprint(current.current)){setConflict(restored);setStatus('Elige qué copia conservar')}else setStatus('Sincronizado')}
      else {session.current.fingerprint='';setTimeout(()=>void sync(),0)}
    }catch(e){session.current=null;setConnected(false);setStatus('No se pudo conectar. Comprueba la cuenta, la frase y los permisos de Firebase.')}
    finally{setBusy(false)}
  }
  useEffect(()=>{
    if(!connected||conflict)return
    const t=setTimeout(()=>void sync(),2000)
    const interval=setInterval(()=>void sync(),60000)
    return ()=>{clearTimeout(t);clearInterval(interval)}
  },[data,connected,conflict])
  async function disconnect(){const s=session.current?.s;session.current=null;setConnected(false);setConflict(null);setPass('');if(s)await s.auth.signOut(s.login);setStatus('Sesión cerrada')}
  return <section className="panel"><h2>Sincronización entre dispositivos</h2>
    <p className="muted">Usa la misma cuenta y frase de cifrado en ambos dispositivos. La frase permanece en memoria durante la sesión.</p>
    {!connected&&<form onSubmit={e=>{e.preventDefault();void connect(false)}}>
      <label className="field"><span>Correo</span><input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
      <label className="field"><span>Contraseña de cuenta</span><input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>
      <label className="field"><span>Frase de cifrado (mínimo 8 caracteres)</span><input type="password" autoComplete="off" required minLength={8} value={pass} onChange={e=>setPass(e.target.value)}/></label>
      <div className="inline-actions"><button className="primary" disabled={busy}>Conectar</button><button type="button" className="secondary" disabled={busy||!email||password.length<6||pass.length<8} onClick={()=>void connect(true)}>Crear cuenta</button></div>
    </form>}
    {connected&&<div className="inline-actions"><button className="secondary" disabled={busy} onClick={()=>void sync()}>Sincronizar ahora</button><button className="secondary" onClick={()=>void disconnect()}>Cerrar sesión</button></div>}
    {conflict&&<div className="warning"><p>Hay dos copias diferentes. Selecciona la que deseas conservar.</p><div className="inline-actions">
      <button className="secondary" onClick={()=>void sync('cloud')}>Usar progreso de la nube</button><button className="secondary" onClick={()=>void sync('local')}>Conservar este dispositivo</button></div></div>}
    <p role="status" className="muted">{status}</p>
  </section>
}

