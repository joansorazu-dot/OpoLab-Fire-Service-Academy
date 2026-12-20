import { useState } from 'react'
import { Download, Upload, ShieldCheck } from 'lucide-react'
import { Heading, useApp } from './ui'
import { dataSchema, nowISO, uid, type AppData, type Question, type StudyCard } from './model'
import { download, previousData } from './storage'

export function Settings() {
  const {data,replace,notify}=useApp()
  const [pending,setPending]=useState<AppData|null>(null)
  const backup=()=>download('opolab-copia-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(data,null,2))
  return <><Heading eyebrow="Preferencias" title="Ajustes" description="Datos, copias de seguridad y conexiones."/>
    <section className="panel"><div className="section-head"><h2>Datos y copias</h2><ShieldCheck size={20}/></div>
      <p className="muted">Los datos se guardan en este navegador. Exporta una copia para conservarlos fuera del dispositivo.</p>
      <div className="inline-actions"><button className="secondary" onClick={backup}><Download size={16}/>Exportar copia</button>
      <label className="secondary upload"><Upload size={16}/>Importar copia<input type="file" accept=".json" onChange={async e=>{
        const f=e.target.files?.[0];if(!f)return
        try{setPending(dataSchema.parse(JSON.parse(await f.text())))}catch{notify('La copia no tiene un formato válido.')}
      }}/></label>
      <button className="secondary" onClick={async()=>{try{const p=await previousData();if(p)setPending(p);else notify('No hay copia anterior.')}catch(e){notify(String(e))}}}>Recuperar copia anterior</button></div>
      {pending&&<div className="warning"><p>La copia contiene {pending.topics.length} temas, {pending.questions.length} preguntas y {pending.attempts.length} respuestas. Sustituirá los datos actuales.</p>
        <div className="inline-actions"><button className="secondary" onClick={()=>setPending(null)}>Cancelar</button><button className="primary" onClick={()=>{backup();replace(pending);setPending(null);notify('Copia restaurada. Se descargó una copia de los datos anteriores.')}}>Restaurar y descargar copia actual</button></div></div>}
    </section>
    <section className="panel"><h2>Instalar en iPhone</h2><p className="muted">Abre la aplicación publicada en Safari, pulsa Compartir y elige «Añadir a pantalla de inicio». Visítala una vez con conexión para habilitar el uso sin conexión.</p></section>
    <Tutor/>
  </>
}
function Tutor() {
  const {data,update,notify}=useApp()
  const endpoint=import.meta.env.VITE_TUTOR_ENDPOINT as string|undefined
  const [topic,setTopic]=useState(''),[action,setAction]=useState('explain'),[prompt,setPrompt]=useState('')
  const [result,setResult]=useState(''),[busy,setBusy]=useState(false)
  const [questions,setQuestions]=useState<Question[]>([]),[cards,setCards]=useState<StudyCard[]>([])
  const selected=data.topics.find(t=>t.id===topic)
  async function ask() {
    if(!endpoint||!selected)return
    setBusy(true);setResult('');setQuestions([]);setCards([])
    try {
      const docs=data.documents.filter(d=>d.topicId===topic).map(d=>d.text).join('\n')
      const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,prompt,topic:selected.title,text:[selected.notes,selected.summary,docs].join('\n')})})
      if(!res.ok)throw new Error('El tutor no pudo responder.')
      const json=await res.json() as {text?:unknown;questions?:unknown;cards?:unknown}
      if(action==='questions' && Array.isArray(json.questions)) {
        const generated:Question[]=json.questions.map((q:Partial<Question>)=>({id:uid(),topicId:topic,text:String(q.text??''),
          options:Array.isArray(q.options)?q.options.map(String):[],correct:Number(q.correct),explanation:String(q.explanation??''),
          reasons:Array.isArray(q.reasons)?q.reasons.map(String):[],difficulty:Number(q.difficulty??2),kind:'ai',source:selected.source,
          page:String(q.page??''),reviewed:false,updated:nowISO()}))
        if(!generated.length||generated.some(q=>q.options.length!==4||new Set(q.options.map(x=>x.toLowerCase().trim())).size!==4||!q.explanation)
          ||!dataSchema.safeParse({...data,questions:generated}).success)throw new Error('El tutor devolvió preguntas inválidas.')
        setQuestions(generated)
      } else if(action==='cards' && Array.isArray(json.cards)) {
        const generated:StudyCard[]=json.cards.map((c:Partial<StudyCard>)=>({id:uid(),topicId:topic,front:String(c.front??''),back:String(c.back??''),
          source:selected.source,page:String(c.page??''),due:'',schedule:'',lastReview:'',updated:nowISO()}))
        if(!generated.length||!dataSchema.safeParse({...data,cards:generated}).success)throw new Error('El tutor devolvió tarjetas inválidas.')
        setCards(generated)
      } else {
        if(typeof json.text!=='string')throw new Error('Respuesta del tutor no válida.')
        setResult(json.text)
      }
    }catch(e){notify(String(e))}finally{setBusy(false)}
  }
  return <section className="panel"><h2>Tutor de estudio</h2>{!endpoint?<p className="muted">Tutor sin configurar. Requiere un servicio externo y un servidor que proteja sus claves. Consulta el README.</p>:
    <><label className="field"><span>Tema de referencia</span><select value={topic} onChange={e=>setTopic(e.target.value)}><option value="">Seleccionar</option>{data.topics.map(t=><option key={t.id} value={t.id}>{t.title}</option>)}</select></label>
    <label className="field"><span>Actividad</span><select value={action} onChange={e=>{setAction(e.target.value);setResult('');setQuestions([]);setCards([])}}><option value="explain">Explicar</option><option value="summary">Resumir</option><option value="compare">Comparar</option><option value="exercise">Proponer ejercicios</option><option value="priorities">Recomendar prioridades</option><option value="questions">Generar preguntas</option><option value="cards">Generar tarjetas</option></select></label>
    <label className="field"><span>Consulta</span><textarea value={prompt} onChange={e=>setPrompt(e.target.value)}/></label>
    <p className="muted">Al consultar se enviarán los apuntes y documentos de este tema al servicio configurado.</p>
    <button className="primary" disabled={!topic||busy} onClick={ask}>{busy?'Consultando…':'Consultar tutor'}</button>
    {result&&<div className="explanation"><p className="preserve">{result}</p><button className="secondary" onClick={()=>{update(d=>{const t=d.topics.find(t=>t.id===topic);if(t)t.annotation+=(t.annotation?'\n':'')+result});notify('Respuesta guardada en anotaciones.')}}>Guardar en anotaciones</button></div>}
    {!!questions.length&&<div className="explanation"><h3>Revisar preguntas propuestas</h3>{questions.map(q=><div className="agenda-day" key={q.id}><strong>{q.text}</strong>
      {q.options.map((o,i)=><p key={i}>{i===q.correct?'✓ ':''}{o}</p>)}<p>{q.explanation}</p></div>)}
      <button className="secondary" onClick={()=>{update(d=>{d.questions.push(...questions.map(q=>({...q,reviewed:true})))});setQuestions([]);notify('Preguntas revisadas incorporadas.')}}>Confirmar revisión y guardar</button></div>}
    {!!cards.length&&<div className="explanation"><h3>Revisar tarjetas propuestas</h3>{cards.map(c=><div className="agenda-day" key={c.id}><strong>{c.front}</strong><p>{c.back}</p></div>)}
      <button className="secondary" onClick={()=>{update(d=>{d.cards.push(...cards)});setCards([]);notify('Tarjetas incorporadas.')}}>Confirmar revisión y guardar</button></div>}</>}
  </section>
}

