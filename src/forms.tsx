import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Trash2, Upload, Download } from 'lucide-react'
import { Dialog, useApp, type ModalState } from './ui'
import { defaultConfig, nowISO, uid, dataSchema, type AppData, type Topic, type Question, type StudyCard, type Call, type PlanTask } from './model'
import { csvCell, parseCSV, recordSession } from './engine'
import { download } from './storage'
import { readDocument } from './documents'

const value = (f: FormData, k: string) => String(f.get(k) ?? '').trim()
function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="field"><span>{label}</span>{children}</label>
}
function Input({ name, initial='', required=false, type='text' }: {name:string; initial?:string; required?:boolean; type?:string}) {
  return <input name={name} defaultValue={initial} required={required} type={type}/>
}
function Area({ name, initial='', required=false }: {name:string; initial?:string; required?:boolean}) { return <textarea name={name} defaultValue={initial} required={required} rows={3}/> }
function TopicSelect({ initial='', required=true }: {initial?:string; required?:boolean}) {
  const {data}=useApp()
  return <select name="topicId" defaultValue={initial} required={required}>
    <option value="">Seleccionar tema</option>{data.topics.map(t=><option key={t.id} value={t.id}>{t.block} · {t.title}</option>)}
  </select>
}
function Footer({ remove }: {remove?:()=>void}) {
  return <div className="form-footer">{remove && <button type="button" className="danger-quiet" onClick={remove}><Trash2 size={16}/>Eliminar</button>}
    <button className="primary" type="submit">Guardar</button></div>
}
export function Forms({ modal, close }: { modal: ModalState; close:()=>void }) {
  const {data,update,notify}=useApp()
  const [busy,setBusy]=useState(false)
  const [timer,setTimer]=useState(false)
  const [started,setStarted]=useState(0)
  const [tick,setTick]=useState(Date.now())
  useEffect(()=>{
    if(!timer)return
    const interval=setInterval(()=>setTick(Date.now()),1000)
    return ()=>clearInterval(interval)
  },[timer])
  const remove=(fn:(d:AppData)=>void) => {
    if (confirm('¿Eliminar este elemento? Esta acción puede afectar a sus datos asociados.')) {update(fn);close();notify('Elemento eliminado.')}
  }
  const submit=(fn:(d:AppData,f:FormData)=>void)=>(e:FormEvent<HTMLFormElement>)=>{
    e.preventDefault(); const f=new FormData(e.currentTarget); update(d=>fn(d,f)); close(); notify('Cambios guardados.')
  }
  const topic=data.topics.find(x=>x.id===modal.id)
  const question=data.questions.find(x=>x.id===modal.id)
  const card=data.cards.find(x=>x.id===modal.id)
  const call=data.calls.find(x=>x.id===modal.id)
  const task=data.tasks.find(x=>x.id===modal.id)
  if (modal.type==='topic') {
    const save=submit((d,f)=>{
      const t:Topic={id:topic?.id??uid(), callId:value(f,'callId'), block:value(f,'block'), parentId:value(f,'parentId'),
        title:value(f,'title'), notes:value(f,'notes'), summary:value(f,'summary'), concepts:value(f,'concepts'),
        source:value(f,'source'), reviewed:value(f,'reviewed'), read:f.has('read'), annotation:value(f,'annotation'), updated:nowISO()}
      if (topic) d.topics=d.topics.map(x=>x.id===topic.id?t:x); else d.topics.push(t)
    })
    return <Dialog title={topic?'Editar tema':'Nuevo tema'} close={close}><form onSubmit={save}>
      <Field label="Título del tema"><Input name="title" initial={topic?.title} required/></Field>
      <div className="form-grid"><Field label="Convocatoria"><select name="callId" defaultValue={topic?.callId??data.settings.activeCall}>
        <option value="">General</option>{data.calls.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
        <Field label="Bloque"><Input name="block" initial={topic?.block} required/></Field></div>
      <Field label="Tema superior (opcional)"><select name="parentId" defaultValue={topic?.parentId??''}>
        <option value="">Ninguno</option>{data.topics.filter(t=>t.id!==topic?.id && !t.parentId).map(t=><option key={t.id} value={t.id}>{t.title}</option>)}</select></Field>
      {(['notes','summary','concepts','annotation'] as const).map((k,i)=><Field key={k} label={['Apuntes','Resumen','Conceptos fundamentales','Anotaciones'][i]}><Area name={k} initial={topic?.[k]}/></Field>)}
      <Field label="Fuente oficial o referencia"><Input name="source" initial={topic?.source}/></Field>
      <Field label="Última revisión"><Input name="reviewed" type="date" initial={topic?.reviewed}/></Field>
      <label className="check"><input type="checkbox" name="read" defaultChecked={topic?.read}/> Tema leído</label>
      <Footer remove={topic?()=>remove(d=>{
        const ids=new Set([topic.id,...d.topics.filter(t=>t.parentId===topic.id).map(t=>t.id)])
        const qs=new Set(d.questions.filter(q=>ids.has(q.topicId)).map(q=>q.id))
        d.topics=d.topics.filter(t=>!ids.has(t.id)); d.questions=d.questions.filter(q=>!qs.has(q.id))
        d.cards=d.cards.filter(c=>!ids.has(c.topicId)); d.documents=d.documents.filter(c=>!ids.has(c.topicId))
        d.attempts=d.attempts.filter(a=>!qs.has(a.questionId)); d.errors=d.errors.filter(e=>!qs.has(e.questionId))
      }):undefined}/>
    </form>{topic && <div className="attachments"><h3>Documentos adjuntos</h3>
      {data.documents.filter(d=>d.topicId===topic.id).map(doc=><div className="line" key={doc.id}><a href={doc.dataUrl} download={doc.name}>{doc.name}</a>
        <button className="icon-btn" onClick={()=>remove(d=>{d.documents=d.documents.filter(x=>x.id!==doc.id)})} aria-label="Eliminar documento"><Trash2 size={16}/></button></div>)}
      <label className="upload secondary"><Upload size={16}/>{busy?'Procesando…':'Adjuntar PDF o TXT'}<input type="file" accept=".pdf,.txt" disabled={busy} onChange={async e=>{
        const file=e.target.files?.[0]; if (!file) return; setBusy(true)
        try { const doc=await readDocument(file,topic.id); update(d=>{d.documents.push(doc)});notify('Documento guardado.');close() }
        catch(err) {notify(String(err))} finally {setBusy(false)}
      }}/></label>
    </div>}</Dialog>
  }
  if (modal.type==='question') return <Dialog title={question?'Editar pregunta':'Nueva pregunta'} close={close}>
    <form onSubmit={e=>{
      e.preventDefault(); const f=new FormData(e.currentTarget)
      const opts=[0,1,2,3].map(i=>value(f,'o'+i)); const correct=Number(value(f,'correct'))
      if (opts.some(x=>!x)||new Set(opts.map(x=>x.toLowerCase())).size!==4) {notify('Las cuatro opciones deben ser distintas.');return}
      update(d=>{
        const q:Question={id:question?.id??uid(),topicId:value(f,'topicId'),text:value(f,'text'),options:opts,correct,
          explanation:value(f,'explanation'),reasons:[0,1,2,3].map(i=>value(f,'r'+i)),difficulty:Number(value(f,'difficulty')),
          kind:value(f,'kind') as Question['kind'],source:value(f,'source'),page:value(f,'page'),reviewed:f.has('reviewed'),updated:nowISO()}
        if(question) d.questions=d.questions.map(x=>x.id===question.id?q:x); else d.questions.push(q)
      });close();notify('Pregunta guardada.')
    }}>
      <Field label="Tema"><TopicSelect initial={question?.topicId??modal.topicId}/></Field>
      <Field label="Enunciado"><Area name="text" initial={question?.text} required/></Field>
      {[0,1,2,3].map(i=><div className="form-grid" key={i}><Field label={'Opción '+String.fromCharCode(65+i)}><Input name={'o'+i} initial={question?.options[i]} required/></Field>
        <Field label="Motivo de esta opción"><Input name={'r'+i} initial={question?.reasons[i]}/></Field></div>)}
      <div className="form-grid"><Field label="Respuesta correcta"><select name="correct" defaultValue={question?.correct??0}>{[0,1,2,3].map(i=><option key={i} value={i}>{String.fromCharCode(65+i)}</option>)}</select></Field>
        <Field label="Dificultad"><select name="difficulty" defaultValue={question?.difficulty??2}><option value="1">Básica</option><option value="2">Media</option><option value="3">Alta</option></select></Field></div>
      <Field label="Explicación"><Area name="explanation" initial={question?.explanation}/></Field>
      <div className="form-grid"><Field label="Origen"><select name="kind" defaultValue={question?.kind??'practice'}><option value="practice">Práctica</option><option value="official">Oficial</option><option value="ai">Generada por IA</option></select></Field>
        <Field label="Página"><Input name="page" initial={question?.page}/></Field></div>
      <Field label="Fuente"><Input name="source" initial={question?.source}/></Field>
      <label className="check"><input type="checkbox" name="reviewed" defaultChecked={question?.reviewed??false}/> Revisada</label>
      <Footer remove={question?()=>remove(d=>{d.questions=d.questions.filter(q=>q.id!==question.id); d.attempts=d.attempts.filter(a=>a.questionId!==question.id); d.errors=d.errors.filter(x=>x.questionId!==question.id)}):undefined}/>
    </form></Dialog>
  if (modal.type==='card') return <Dialog title={card?'Editar tarjeta':'Nueva tarjeta'} close={close}><form onSubmit={submit((d,f)=>{
    const c:StudyCard={id:card?.id??uid(),topicId:value(f,'topicId'),front:value(f,'front'),back:value(f,'back'),source:value(f,'source'),
      page:value(f,'page'),due:card?.due??'',schedule:card?.schedule??'',lastReview:card?.lastReview??'',updated:nowISO()}
    if(card) d.cards=d.cards.map(x=>x.id===card.id?c:x);else d.cards.push(c)
  })}>
    <Field label="Tema"><TopicSelect initial={card?.topicId??modal.topicId}/></Field>
    <Field label="Pregunta"><Area name="front" initial={card?.front} required/></Field><Field label="Respuesta"><Area name="back" initial={card?.back} required/></Field>
    <Field label="Fuente"><Input name="source" initial={card?.source}/></Field><Field label="Página"><Input name="page" initial={card?.page}/></Field>
    <Footer remove={card?()=>remove(d=>{d.cards=d.cards.filter(c=>c.id!==card.id)}):undefined}/>
  </form></Dialog>
  if (modal.type==='call') return <Dialog title={call?'Editar convocatoria':'Nueva convocatoria'} close={close}><form onSubmit={submit((d,f)=>{
    const c:Call={id:call?.id??uid(),name:value(f,'name'),authority:value(f,'authority'),places:value(f,'places'),status:value(f,'status'),
      published:value(f,'published'),deadline:value(f,'deadline'),examDate:value(f,'examDate'),requirements:value(f,'requirements'),
      licences:value(f,'licences'),bases:value(f,'bases'),syllabus:value(f,'syllabus'),evaluation:value(f,'evaluation'),source:value(f,'source'),
      updated:value(f,'updated'),checklist:call?.checklist??[],config:call?.config??defaultConfig()}
    if(call) d.calls=d.calls.map(x=>x.id===call.id?c:x);else d.calls.push(c)
  })}>
    {(['name','authority','places','status','published','deadline','examDate','source','updated'] as const).map((k,i)=><Field key={k} label={['Nombre','Administración','Plazas','Estado','Publicación','Fin de inscripción','Fecha de examen','Fuente oficial','Actualizado'][i]}>
      <Input name={k} initial={call?.[k]} required={k==='name'||k==='source'||k==='updated'} type={['published','deadline','examDate','updated'].includes(k)?'date':'text'}/></Field>)}
    {(['requirements','licences','bases','syllabus','evaluation'] as const).map((k,i)=><Field key={k} label={['Requisitos','Carnets','Bases oficiales','Temario oficial','Sistema de evaluación'][i]}><Area name={k} initial={call?.[k]}/></Field>)}
    <Footer remove={call?()=>remove(d=>{d.calls=d.calls.filter(c=>c.id!==call.id);d.topics.forEach(t=>{if(t.callId===call.id)t.callId=''});if(d.settings.activeCall===call.id)d.settings.activeCall=''}):undefined}/>
  </form></Dialog>
  if (modal.type==='task') return <Dialog title={task?'Editar tarea':'Nueva tarea'} close={close}><form onSubmit={submit((d,f)=>{
    const t:PlanTask={id:task?.id??uid(),title:value(f,'title'),date:value(f,'date'),minutes:Number(value(f,'minutes')),
      kind:value(f,'kind') as PlanTask['kind'],topicId:value(f,'topicId'),done:task?.done??false,auto:false}
    if(task)d.tasks=d.tasks.map(x=>x.id===task.id?t:x);else d.tasks.push(t)
  })}>
    <Field label="Nombre"><Input name="title" initial={task?.title} required/></Field>
    <Field label="Fecha"><Input name="date" type="date" initial={task?.date??new Date().toLocaleDateString('sv-SE')} required/></Field>
    <Field label="Minutos"><input type="number" name="minutes" min="1" defaultValue={task?.minutes??25} required/></Field>
    <Field label="Actividad"><select name="kind" defaultValue={task?.kind??'study'}>{['study','review','test','exam','errors'].map((k,i)=><option key={k} value={k}>{['Estudio','Repaso','Test','Simulacro','Errores'][i]}</option>)}</select></Field>
    <Field label="Tema"><TopicSelect initial={task?.topicId} required={false}/></Field>
    <Footer remove={task?()=>remove(d=>{d.tasks=d.tasks.filter(t=>t.id!==task.id)}):undefined}/>
  </form></Dialog>
  if (modal.type==='note') return <Dialog title="Anotación del error" close={close}><form onSubmit={submit((d,f)=>{
    const note={questionId:modal.id??'',cause:value(f,'cause'),note:value(f,'note'),reported:f.has('reported')}
    d.errors=[...d.errors.filter(x=>x.questionId!==note.questionId),note]
  })}>
    <Field label="Causa"><select name="cause" defaultValue={data.errors.find(e=>e.questionId===modal.id)?.cause??''}><option value="">Sin clasificar</option>
      {['Desconocimiento','Confusión de conceptos','Mala interpretación','Falta de atención','Memorización insuficiente','Respuesta precipitada'].map(x=><option key={x}>{x}</option>)}</select></Field>
    <Field label="Nota"><Area name="note" initial={data.errors.find(e=>e.questionId===modal.id)?.note}/></Field>
    <label className="check"><input type="checkbox" name="reported" defaultChecked={data.errors.find(e=>e.questionId===modal.id)?.reported}/> Posible error en la pregunta</label>
    <Footer/>
  </form></Dialog>
  if (modal.type==='timer') return <Dialog title="Temporizador de estudio" close={()=>{
    if(timer){update(d=>{d.sessions.push(recordSession((Date.now()-started)/60000,'study',modal.topicId??''))});notify('Sesión registrada.')}
    close()
  }}>
    {modal.topicId&&<p className="muted">{data.topics.find(t=>t.id===modal.topicId)?.title}</p>}
    <div className="timer-display">{timer?String(Math.floor((tick-started)/60000)).padStart(2,'0')+':'+String(Math.floor((tick-started)/1000)%60).padStart(2,'0'):'00:00'}</div>
    <button className="primary" onClick={()=>{
      if(!timer){const now=Date.now();setStarted(now);setTick(now);setTimer(true)} else {update(d=>{d.sessions.push(recordSession((Date.now()-started)/60000,'study',modal.topicId??''))});close();notify('Sesión registrada.')}
    }}>{timer?'Terminar y guardar':'Iniciar sesión'}</button>
    {timer && <button className="secondary" onClick={()=>{update(d=>{d.sessions.push(recordSession((Date.now()-started)/60000,'study',modal.topicId??''))});close()}}>Guardar y cerrar</button>}
  </Dialog>
  if (modal.type==='bank') return <BankImport close={close}/>
  if (modal.type==='topicimport') return <TopicImport close={close}/>
  return null
}

function TopicImport({close}:{close:()=>void}) {
  const {data,update,notify}=useApp()
  const [file,setFile]=useState<File|null>(null),[busy,setBusy]=useState(false),[message,setMessage]=useState('')
  async function importFile(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();if(!file)return
    const f=new FormData(e.currentTarget), block=value(f,'block'), title=value(f,'title'), callId=value(f,'callId')
    setBusy(true)
    try {
      if(file.name.toLowerCase().endsWith('.json')) {
        const rows=JSON.parse(await file.text())
        if(!Array.isArray(rows)||!rows.every(r=>typeof r.title==='string'&&r.title.trim()))throw new Error('El JSON debe ser una lista con título en cada tema.')
        const topics:Topic[]=rows.map(r=>({id:uid(),callId,block:String(r.block||block),parentId:'',title:r.title.trim(),
          notes:String(r.notes??''),summary:String(r.summary??''),concepts:String(r.concepts??''),source:String(r.source??''),
          reviewed:'',read:false,annotation:'',updated:nowISO()}))
        update(d=>{d.topics.push(...topics)});notify(topics.length+' temas importados.')
      } else {
        const id=uid(), doc=await readDocument(file,id)
        const t:Topic={id,callId,block,parentId:'',title,notes:doc.text,summary:'',concepts:'',source:file.name,
          reviewed:'',read:false,annotation:'',updated:nowISO()}
        update(d=>{d.topics.push(t);d.documents.push(doc)})
        notify(doc.text.trim()?'Documento y tema importados.':'Documento guardado. No se detectó texto; puede ser un PDF escaneado.')
      }
      close()
    }catch(err){setMessage(String(err))}finally{setBusy(false)}
  }
  return <Dialog title="Importar temario" close={close}><form onSubmit={importFile}>
    <p className="muted">Importa un PDF, TXT o una lista JSON de temas. El PDF se procesa en este dispositivo.</p>
    <Field label="Archivo"><input type="file" accept=".pdf,.txt,.json" required onChange={e=>{setFile(e.target.files?.[0]??null);setMessage('')}}/></Field>
    <Field label="Título del tema"><Input key={file?.name??''} name="title" initial={file?.name.replace(/\.[^.]+$/,'')??''} required={!file?.name.endsWith('.json')}/></Field>
    <Field label="Bloque"><Input name="block" required/></Field>
    <Field label="Convocatoria"><select name="callId" defaultValue={data.settings.activeCall}><option value="">General</option>{data.calls.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
    {message&&<p className="warning">{message}</p>}<div className="form-footer"><button className="primary" disabled={!file||busy}>{busy?'Procesando…':'Importar'}</button></div>
  </form></Dialog>
}

function BankImport({close}:{close:()=>void}) {
  const {data,update,notify}=useApp()
  const [preview,setPreview]=useState<Question[]>([])
  const [message,setMessage]=useState('')
  async function read(file:File) {
    try {
      const raw=await file.text()
      let rows:Record<string,unknown>[]
      if(file.name.toLowerCase().endsWith('.json')) {
        const parsed=JSON.parse(raw); if(!Array.isArray(parsed))throw new Error('El JSON debe contener una lista de preguntas.')
        rows=parsed
      } else {
        const [headers,...body]=parseCSV(raw)
        if(!headers)throw new Error('Archivo vacío.')
        rows=body.map(row=>Object.fromEntries(headers.map((h,i)=>[h.trim(),row[i]??''])))
      }
      const added:Question[]=[], seen=new Set(data.questions.map(q=>q.text.trim().toLowerCase()))
      let skipped=0
      for(const row of rows) {
        const q:Question={id:uid(),topicId:String(row.topicId??''),text:String(row.text??'').trim(),
          options:Array.isArray(row.options)?row.options.map(String):[0,1,2,3].map(i=>String(row['option'+i]??'')),
          correct:Number(row.correct),explanation:String(row.explanation??''),reasons:Array.isArray(row.reasons)?row.reasons.map(String):[],
          difficulty:Number(row.difficulty??2),kind:['official','practice','ai'].includes(String(row.kind))?row.kind as Question['kind']:'practice',
          source:String(row.source??''),page:String(row.page??''),reviewed:false,updated:nowISO()}
        const candidate={...dataSchema.parse(data),questions:[q]}
        if(!dataSchema.safeParse(candidate).success || !data.topics.some(t=>t.id===q.topicId) ||
          !Number.isInteger(q.correct)||q.correct<0||q.options.length!==4||new Set(q.options.map(x=>x.trim().toLowerCase())).size!==4||seen.has(q.text.toLowerCase())) {skipped++;continue}
        seen.add(q.text.toLowerCase());added.push(q)
      }
      setPreview(added);setMessage(added.length+' válidas · '+skipped+' omitidas por datos inválidos o duplicados.')
    } catch(e) {setPreview([]);setMessage(String(e))}
  }
  return <Dialog title="Banco de preguntas" close={close}>
    <p className="muted">Importa un JSON o CSV con topicId, text, option0–option3 y correct (0–3). Los temas deben existir.</p>
    <label className="secondary upload"><Upload size={16}/>Seleccionar archivo<input type="file" accept=".json,.csv" onChange={e=>{if(e.target.files?.[0])void read(e.target.files[0])}}/></label>
    {message && <p role="status">{message}</p>}
    {preview.slice(0,5).map(q=><p className="line" key={q.id}>{q.text}</p>)}
    <div className="form-footer"><button className="secondary" onClick={()=>download('preguntas.json',JSON.stringify(data.questions,null,2))}><Download size={16}/>Exportar JSON</button>
      <button className="secondary" onClick={()=>{
        const headers=['topicId','text','option0','option1','option2','option3','correct','difficulty','kind','explanation','source','page']
        const rows=data.questions.map(q=>[q.topicId,q.text,...q.options,q.correct,q.difficulty,q.kind,q.explanation,q.source,q.page].map(x=>csvCell(String(x))).join(','))
        download('preguntas.csv',[headers.join(','),...rows].join('\n'),'text/csv')
      }}>Exportar CSV</button>
      <button className="primary" disabled={!preview.length} onClick={()=>{update(d=>{d.questions.push(...preview)});notify('Preguntas importadas.');close()}}>Importar {preview.length}</button></div>
  </Dialog>
}
