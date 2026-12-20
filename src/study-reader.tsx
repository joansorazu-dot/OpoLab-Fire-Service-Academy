import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, FileText, Pencil, RotateCcw, Target } from 'lucide-react'
import { useApp } from './ui'
import { nowISO, uid } from './model'
import { lessonForTopic, normIdsForTopic } from './study-library'
import { manualsForTopic } from './study-manuals'
import { ManualReader } from './study-pdf-reader'

type NormBlock={title:string;text:string}
type NormDoc={title:string;source:string;cutoff?:string;edition?:string;format?:string;blocks:NormBlock[]}

function NormReader({number}:{number:number}) {
  const [docs,setDocs]=useState<NormDoc[]|null>(null),[error,setError]=useState(false)
  const [query,setQuery]=useState(''),[limit,setLimit]=useState(15),[retry,setRetry]=useState(0)
  useEffect(()=>{
    const abort=new AbortController()
    setDocs(null);setError(false);setQuery('');setLimit(15)
    fetch(import.meta.env.BASE_URL+'study-laws/b'+number+'.json',{signal:abort.signal})
      .then(r=>{if(!r.ok)throw new Error('No disponible');return r.json() as Promise<NormDoc[]>})
      .then(setDocs).catch(()=>{if(!abort.signal.aborted)setError(true)})
    return ()=>abort.abort()
  },[number,retry])
  if(error)return <div className="warning">No se pudo abrir el texto guardado. <button className="text-link" onClick={()=>setRetry(x=>x+1)}>Reintentar</button></div>
  if(!docs)return <p className="muted">Cargando texto normativo…</p>
  const q=query.trim().toLocaleLowerCase('es')
  return <div className="norm-reader">
    <input type="search" aria-label="Buscar en el texto normativo" placeholder="Buscar artículo o palabra…" value={query} onChange={e=>{setQuery(e.target.value);setLimit(15)}}/>
    {docs.map(doc=>{
      const blocks=doc.blocks.filter(b=>!q||(b.title+' '+b.text).toLocaleLowerCase('es').includes(q))
      return <section className="norm-doc" key={doc.title}>
        <h3>{doc.title}</h3>
        <p className="muted">{doc.cutoff?'Versión de referencia a 17/11/2025 · BOE':doc.edition}. {doc.format==='pdf-text'&&'Extracción de la publicación, que puede incluir apartados fuera del anexo.'}</p>
        <div className="norm-blocks">{blocks.slice(0,limit).map((b,i)=><details key={b.title+'-'+i}>
          <summary>{b.title}<ChevronDown size={16}/></summary><div className="norm-text">{b.text}</div>
        </details>)}</div>
        {!blocks.length&&<p className="muted">Sin coincidencias.</p>}
        {blocks.length>limit&&<button className="secondary" onClick={()=>setLimit(n=>n+25)}>Mostrar más ({blocks.length-limit})</button>}
        <a className="text-link" href={doc.source} target="_blank" rel="noreferrer">Consultar fuente oficial <ArrowRight size={15}/></a>
      </section>
    })}
  </div>
}

export function StudyReader({topicId}:{topicId:string}) {
  const {data,update,go,study,open,launch,notify}=useApp()
  const topic=data.topics.find(t=>t.id===topicId)
  const lesson=useMemo(()=>topic?lessonForTopic(topic.id,topic.title):undefined,[topic?.id,topic?.title])
  const norms=topic?normIdsForTopic(topic.id,topic.title):[]
  const manuals=topic?manualsForTopic(topic.id,topic.title):[]
  const [selected,setSelected]=useState<number|null>(null)
  const started=useRef(Date.now())
  useEffect(()=>{setSelected(null);started.current=Date.now()},[topicId])
  if(!topic)return <div className="panel"><h2>Tema no encontrado</h2><button className="secondary" onClick={()=>go('syllabus')}><ArrowLeft size={16}/> Volver al temario</button></div>
  const related=data.topics.filter(t=>t.callId===topic.callId), pos=related.findIndex(t=>t.id===topic.id)
  const documents=data.documents.filter(d=>d.topicId===topic.id)
  const call=data.calls.find(c=>c.id===topic.callId)
  const check=lesson?.check
  const correctIndex=topic.id.split('').reduce((n,c)=>n+c.charCodeAt(0),0)%4
  const options=check?[...check.slice(2)]:[]
  if(check)options.splice(correctIndex,0,check[1])
  function answer(i:number){
    if(!check||selected!==null)return
    setSelected(i)
    const qid='study-reader-'+topicId, at=nowISO()
    update(d=>{
      if(!d.questions.some(q=>q.id===qid))d.questions.push({id:qid,topicId,text:check[0],options,correct:correctIndex,
        explanation:check[1]+'. '+lesson!.lead,reasons:[],difficulty:1,kind:'practice',source:topic!.source,page:'Lectura del tema',reviewed:true,updated:at})
      d.attempts.push({id:uid(),questionId:qid,topicId,selected:i,correct:i===correctIndex,confidence:'unsure',
        ms:Math.max(0,Date.now()-started.current),at,mode:'practice'})
    })
  }
  function toggleRead(){
    update(d=>{const t=d.topics.find(x=>x.id===topicId);if(t){t.read=!t.read;t.reviewed=t.read?nowISO():''}})
    notify(topic!.read?'Marcado como pendiente.':'Tema marcado como leído.')
  }
  function jump(id:string){document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'})}
  return <>
    <button className="text-link" onClick={()=>go('syllabus')}><ArrowLeft size={16}/> Volver al temario</button>
    <div className="study-heading">
      <div className="eyebrow">{call?.name||'Temario personal'} · {topic.block}</div>
      <h1>{topic.title}</h1>
      {lesson&&<p>{lesson.lead}</p>}
      <div className="inline-actions">
        <button className="secondary" onClick={toggleRead}><Check size={16}/>{topic.read?'Marcar como pendiente':'Marcar como leído'}</button>
        <button className="secondary" onClick={()=>launch({mode:'free',topicId})}><Target size={16}/> Practicar este tema</button>
        <button className="icon-btn" aria-label="Editar tema y notas" onClick={()=>open({type:'topic',id:topicId})}><Pencil size={17}/></button>
      </div>
    </div>
    <div className="study-layout">
      <aside className="study-contents">
        <details open><summary><BookOpen size={17}/> Contenido <ChevronDown size={15}/></summary>
          <div className="study-toc">{lesson?.sections.map(([title],i)=><button key={i} onClick={()=>jump('study-section-'+i)}>{i+1}. {title}</button>)}
            {!!norms.length&&<button onClick={()=>jump('study-norms')}>Textos normativos</button>}
            {!!manuals.length&&<button onClick={()=>jump('study-manuals')}>Manuales completos</button>}
            {!!documents.length&&<button onClick={()=>jump('study-docs')}>Documentos guardados</button>}
            {check&&<button onClick={()=>jump('study-check')}>Autoevaluación</button>}
          </div>
        </details>
      </aside>
      <article className="study-article">
        {lesson?.sections.map(([title,text],i)=><section className="study-section" id={'study-section-'+i} key={i}>
          <div className="eyebrow">Apartado {i+1}</div><h2>{title}</h2><p>{text}</p>
        </section>)}
        {!lesson&&<section className="study-section"><h2>Apuntes del tema</h2>
          {topic.notes||topic.summary?<p className="preserve">{topic.notes||topic.summary}</p>:<p className="muted">Este tema todavía no tiene apuntes escritos.</p>}
          <button className="secondary" onClick={()=>open({type:'topic',id:topicId})}><Pencil size={16}/> Editar apuntes</button>
        </section>}
        {lesson&&topic.notes&&topic.notes!==lesson.lead&&<section className="study-section">
          <h2>Notas guardadas</h2><p className="preserve">{topic.notes}</p>
        </section>}
        {!!norms.length&&<section className="study-section" id="study-norms"><div className="eyebrow">Consulta dentro de OpoLab</div>
          <h2>Textos normativos</h2><p className="muted">Se muestran las ediciones indicadas. Comprueba el alcance y las exclusiones de cada convocatoria.</p>
          {norms.map(n=><NormReader key={n} number={n}/>)}
        </section>}
        {!!manuals.length&&<section className="study-section" id="study-manuals">
          <div className="eyebrow">Biblioteca técnica</div><h2>Manuales de estudio</h2>
          <p className="muted">Abre las páginas, busca conceptos y continúa desde la última página guardada.</p>
          {manuals.map(m=><ManualReader key={m.id} manual={m} position={data.settings.readingPositions[m.id]??1}
            onPosition={n=>update(d=>{d.settings.readingPositions[m.id]=n})}/>)}
        </section>}
        {!!documents.length&&<section className="study-section" id="study-docs"><h2>Documentos guardados</h2>
          {documents.map(d=><details className="document-reading" key={d.id}><summary><FileText size={16}/> {d.name}</summary>
            {d.text?<div className="norm-text">{d.text}</div>:<p className="muted">El documento no contiene texto extraído.</p>}
            {d.dataUrl&&<a href={d.dataUrl} download={d.name} className="text-link">Descargar documento</a>}
          </details>)}
        </section>}
        {check&&<section className="study-section" id="study-check"><div className="eyebrow">Comprueba lo aprendido</div><h2>{check[0]}</h2>
          <div className="options">{options.map((o,i)=><button key={o} className={'option '+(selected===null?'':i===correctIndex?'right':selected===i?'wrong':'')}
            disabled={selected!==null} onClick={()=>answer(i)}><b>{String.fromCharCode(65+i)}</b>{o}</button>)}</div>
          {selected!==null&&<div className="explanation" role="status"><strong>{selected===correctIndex?'Correcto':'Respuesta correcta'}</strong>
            <p>{check[1]}. {lesson!.lead}</p>
            <button className="text-link" onClick={()=>{setSelected(null);started.current=Date.now()}}><RotateCcw size={15}/> Repetir</button>
          </div>}
        </section>}
        <div className="study-pagination">
          <button className="secondary" disabled={pos<=0} onClick={()=>study(related[pos-1].id)}><ArrowLeft size={16}/> Anterior</button>
          <button className="secondary" disabled={pos<0||pos>=related.length-1} onClick={()=>study(related[pos+1].id)}>Siguiente <ArrowRight size={16}/></button>
        </div>
      </article>
    </div>
  </>
}

