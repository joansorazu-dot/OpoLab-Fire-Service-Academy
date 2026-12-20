import { useCallback, useEffect, useRef, useState } from 'react'
import { Activity, BookMarked, BookOpen, CalendarDays, ClipboardCheck, FileText, Flame, GraduationCap, House, Layers, Menu, Settings as SettingsIcon, Target, TimerReset, X } from 'lucide-react'
import { AppContext, type Launch, type ModalState, type View } from './ui'
import { dataSchema, emptyData, type AppData } from './model'
import { loadData, saveData } from './storage'
import { Home, Syllabus, Review, Errors, Statistics, Planning, Calls } from './views'
import { Training } from './training'
import { Forms } from './forms'
import { Settings } from './settings'
import { withSeed } from './seed'
import { FirebaseSync } from './firebase-sync'
import { StudyReader } from './study-reader'
import { TrainingVisitProvider } from './training-visit'

const navigation=[
  {id:'home',label:'Inicio',icon:House},{id:'syllabus',label:'Temario',icon:BookOpen},
  {id:'training',label:'Entrenamiento',icon:Target},{id:'exams',label:'Simulacros',icon:ClipboardCheck},
  {id:'review',label:'Repaso inteligente',icon:TimerReset},{id:'errors',label:'Cuaderno de errores',icon:BookMarked},
  {id:'stats',label:'Estadísticas',icon:Activity},{id:'plan',label:'Planificación',icon:CalendarDays},
  {id:'calls',label:'Convocatorias',icon:FileText},{id:'settings',label:'Ajustes',icon:SettingsIcon}
] as const
export function App() {
  const [data,setData]=useState<AppData>(emptyData), [ready,setReady]=useState(false)
  const [view,setView]=useState<View>('home'), [modal,setModal]=useState<ModalState|null>(null)
  const [studyTopicId,setStudyTopicId]=useState('')
  const [launch,setLaunch]=useState<Launch>({mode:'free'}), [runKey,setRunKey]=useState(0)
  const [more,setMore]=useState(false),[notice,setNotice]=useState(''),[status,setStatus]=useState('Cargando')
  const [failure,setFailure]=useState(''), queue=useRef<Promise<void>>(Promise.resolve()), toast=useRef<ReturnType<typeof setTimeout>|null>(null)
  const notify=useCallback((message:string)=>{setNotice(message);if(toast.current)clearTimeout(toast.current);toast.current=setTimeout(()=>setNotice(''),4500)},[])
  useEffect(()=>{
    let live=true
    loadData().then(async d=>{const seeded=withSeed(d);if(seeded.seedVersion!==d.seedVersion)await saveData(seeded)
      if(live){setData(seeded);setReady(true);setStatus('Guardado local')}})
      .catch(e=>{if(live){setFailure(String(e));setStatus('Error de almacenamiento')}})
    return ()=>{live=false}
  },[])
  const initial=useRef(true)
  useEffect(()=>{
    if(!ready)return
    if(initial.current){initial.current=false;return}
    setStatus('Guardando')
    queue.current=queue.current.catch(()=>{}).then(()=>saveData(data)).then(()=>setStatus('Guardado local')).catch(e=>{setStatus('Error al guardar');notify('No se pudo guardar: '+String(e))})
  },[data,ready,notify])
  const update=useCallback((fn:(d:AppData)=>void)=>setData(old=>{
    const next=structuredClone(old);fn(next)
    if(!dataSchema.safeParse(next).success){queueMicrotask(()=>notify('No se guardaron los cambios. Revisa los campos obligatorios.'));return old}
    return next
  }),[notify])
  const go=useCallback((v:View)=>{setView(v);setMore(false);setModal(null);window.scrollTo({top:0,behavior:'instant'})
    if(v==='training'||v==='exams'){setLaunch({mode:v==='exams'?'exam':'free'});setRunKey(k=>k+1)}},[])
  const start=useCallback((l:Launch)=>{setLaunch(l);setRunKey(k=>k+1);setView(l.mode==='exam'?'exams':'training');setMore(false);window.scrollTo(0,0)},[])
  const study=useCallback((id:string)=>{setStudyTopicId(id);setView('study');setMore(false);setModal(null);window.scrollTo(0,0)},[])
  const replace=useCallback((d:AppData)=>setData(withSeed(d)),[])
  const currentLabel=view==='study'?'Estudio del tema':navigation.find(n=>n.id===view)?.label
  if(failure)return <main className="fatal"><h1>No se pudieron abrir los datos</h1><p>{failure}</p><button className="secondary" onClick={()=>location.reload()}>Reintentar</button></main>
  if(!ready)return <main className="fatal">Abriendo OpoLab…</main>
  return <AppContext.Provider value={{data,update,replace,go,open:setModal,notify,launch:start,study}}><TrainingVisitProvider>
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><Flame size={25} strokeWidth={2.2}/></div><div><strong>OpoLab</strong><small>FIRE SERVICE ACADEMY</small></div></div>
        <div className="nav-label">ESPACIO DE ESTUDIO</div>
        <nav className="side-nav">{navigation.map((n,i)=><div key={n.id}>{i===6&&<div className="nav-divider"/>}
          <button className={view===n.id||(view==='study'&&n.id==='syllabus')?'active':''} onClick={()=>go(n.id)}><n.icon size={19} strokeWidth={1.8}/>{n.label}</button></div>)}</nav>
        <div className="sidebar-foot"><div className="avatar"><GraduationCap size={19}/></div><div><strong>Academia personal</strong><small><span className="live-dot"/> {status}</small></div></div>
      </aside>
      <main className="main">
        <header className="topbar"><div className="breadcrumb"><Layers size={16}/> <span>Academia</span><span className="crumb-sep">/</span><strong>{currentLabel}</strong></div>
          <div className="top-right"><span className="status"><i className="live-dot"/>{status}</span><span className="top-date">{new Date().toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'})}</span></div></header>
        <div className="content">
          {view==='home'&&<Home/>}{view==='syllabus'&&<Syllabus/>}
          {view==='study'&&<StudyReader topicId={studyTopicId}/>}
          {(view==='training'||view==='exams')&&<Training key={runKey} launch={launch}/>}
          {view==='review'&&<Review/>}{view==='errors'&&<Errors/>}{view==='stats'&&<Statistics/>}
          {view==='plan'&&<Planning/>}{view==='calls'&&<Calls/>}{view==='settings'&&<Settings/>}
          <div hidden={view!=='settings'}><FirebaseSync/></div>
        </div>
      </main>
      <nav className="mobile-nav">{navigation.slice(0,4).map(n=><button key={n.id} className={view===n.id||(view==='study'&&n.id==='syllabus')?'active':''} onClick={()=>go(n.id)}><n.icon size={20}/><span>{n.id==='training'?'Practicar':n.label}</span></button>)}
        <button className={more||navigation.slice(4).some(n=>n.id===view)?'active':''} onClick={()=>setMore(!more)}>{more?<X size={20}/>:<Menu size={20}/>}<span>Más</span></button></nav>
      {more&&<div className="sheet-backdrop" onClick={()=>setMore(false)}><div className="mobile-sheet" onClick={e=>e.stopPropagation()}>
        <h2>Más secciones</h2>{navigation.slice(4).map(n=><button key={n.id} className={view===n.id?'active':''} onClick={()=>go(n.id)}><n.icon size={19}/>{n.label}</button>)}</div></div>}
      {modal&&<Forms key={modal.type+(modal.id??'')} modal={modal} close={()=>setModal(null)}/>}
      {notice&&<div role="status" className="toast">{notice}</div>}
    </div>
  </TrainingVisitProvider></AppContext.Provider>
}
