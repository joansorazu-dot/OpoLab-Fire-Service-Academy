import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Bookmark, Flag, Clock, Check } from 'lucide-react'
import { useApp, Heading, Empty, type Launch } from './ui'
import { examQuestions, priorityQuestions, recovered, errorIds, shuffle, scoreExam, recordSession } from './engine'
import { defaultConfig, nowISO, uid, visibleQuestions, visibleTopics, type Attempt, type ExamConfig, type Question } from './model'
import { TrainingPrompt } from './training-prompt'
import { useTrainingVisit } from './training-visit'

type Confidence = Attempt['confidence']
type Run = { questions:Question[]; reserves:Question[]; config:ExamConfig; exam:boolean; immediate:boolean; started:number }
const clockText=(ms:number)=>{const s=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
export function Training({ launch }: {launch:Launch}) {
  const {data,go}=useApp()
  const {setVisit}=useTrainingVisit()
  const [mode,setMode]=useState<Launch['mode']>(launch.mode)
  const [run,setRun]=useState<Run|null>(null)
  const [topic,setTopic]=useState(launch.topicId??'')
  const [count,setCount]=useState(10), [difficulty,setDifficulty]=useState(0)
  const [minutes,setMinutes]=useState(0), [immediate,setImmediate]=useState(true), [newOnly,setNewOnly]=useState(false)
  const [message,setMessage]=useState('')
  const exam=mode==='exam'
  function start() {
    let pool=visibleQuestions(data).filter(q=>q.reviewed || q.kind!=='ai')
    if(topic) pool=pool.filter(q=>q.topicId===topic || data.topics.some(t=>t.id===q.topicId && t.parentId===topic))
    if(difficulty)pool=pool.filter(q=>q.difficulty===difficulty)
    if(newOnly)pool=pool.filter(q=>!data.attempts.some(a=>a.questionId===q.id))
    if(mode==='weak')pool=pool.filter(q=>errorIds(data).includes(q.id)&&!recovered(q.id,data.attempts))
    if(!pool.length){setMessage('No hay preguntas disponibles con estos filtros. Añade preguntas al banco o cambia la selección.');return}
    const config={...defaultConfig(),count,minutes:minutes||1440}
    const ordered=mode==='adaptive'||mode==='weak'?priorityQuestions(data).filter(q=>pool.some(p=>p.id===q.id)):shuffle(pool)
    setVisit(null)
    setRun({questions:ordered.slice(0,count),reserves:[],config,exam:false,immediate,started:Date.now()})
  }
  if(run)return <Session run={run} onClose={()=>setRun(null)}/>
  return <><Heading eyebrow={exam?'Evaluación':'Práctica activa'} title={exam?'Simulacros':'Entrenamiento'} description={exam?'Configura las condiciones de la convocatoria.':'Practica con tu banco y adapta cada sesión a tu objetivo.'}/>
    {!exam&&<TrainingPrompt/>}
    {exam?<ExamSetup onStart={setRun}/>:<div className="panel setup">
      <h2>Configurar sesión</h2>
      <div className="mode-grid">{(['free','adaptive','quick','weak'] as const).map((m,i)=><button key={m} className={'mode '+(mode===m?'selected':'')} onClick={()=>{setMode(m);if(m==='quick')setCount(5);setMessage('')}}>
        <strong>{['Libre','Adaptativo','Rápido','Eliminar debilidades'][i]}</strong><small>{['Elige tus filtros','Prioriza tus necesidades','Sesiones cortas','Recupera errores'][i]}</small></button>)}</div>
      <div className="form-grid"><label className="field"><span>Tema o subtema</span><select value={topic} onChange={e=>setTopic(e.target.value)}><option value="">Todo el temario</option>{visibleTopics(data).map(t=><option key={t.id} value={t.id}>{t.block} · {t.title}</option>)}</select></label>
      <label className="field"><span>Dificultad</span><select value={difficulty} onChange={e=>setDifficulty(+e.target.value)}><option value="0">Todas</option><option value="1">Básica</option><option value="2">Media</option><option value="3">Alta</option></select></label></div>
      <div className="form-grid"><label className="field"><span>Preguntas</span><select value={count} onChange={e=>setCount(+e.target.value)}>{[5,10,15,20,30,50].map(n=><option key={n}>{n}</option>)}</select></label>
      <label className="field"><span>Tiempo límite (min, 0 sin límite)</span><input type="number" min="0" max="1440" value={minutes} onChange={e=>setMinutes(Math.max(0,+e.target.value))}/></label></div>
      <label className="check"><input type="checkbox" checked={immediate} onChange={e=>setImmediate(e.target.checked)}/> Corrección inmediata</label>
      <label className="check"><input type="checkbox" checked={newOnly} onChange={e=>setNewOnly(e.target.checked)}/> Solo preguntas nuevas</label>
      {message&&<p role="alert" className="warning">{message}</p>}
      <div className="form-footer"><button className="primary" onClick={start}>Comenzar sesión <ArrowRight size={17}/></button></div>
    </div>}
    {exam&&<ExamHistory/>}
  </>
}
function ExamSetup({onStart}:{onStart:(run:Run)=>void}) {
  const {data,update}=useApp()
  const active=data.calls.find(c=>c.id===data.settings.activeCall)
  const [config,setConfig]=useState<ExamConfig>(active?.config??defaultConfig())
  const [error,setError]=useState('')
  const set=(key:keyof ExamConfig,n:number)=>setConfig(c=>({...c,[key]:n}))
  function start() {
    const qs=examQuestions(visibleQuestions(data).filter(q=>q.kind!=='ai'||q.reviewed),config)
    if(!qs.length){setError('Comprueba la distribución y el banco. Se necesitan suficientes preguntas por tema y para las reservas.');return}
    if(active)update(d=>{const c=d.calls.find(c=>c.id===active.id);if(c)c.config=config})
    onStart({questions:qs.slice(0,config.count),reserves:qs.slice(config.count),config,exam:true,immediate:false,started:Date.now()})
  }
  return <div className="panel setup"><h2>Configuración del simulacro</h2><p className="muted">{active?.name??'Configuración general'}</p>
    <div className="form-grid">{(['count','minutes','correct','penalty','blank','pass','reserves'] as const).map((k,i)=><label className="field" key={k}><span>{['Preguntas','Duración (min)','Valor del acierto','Penalización por error','Valor en blanco','Nota mínima','Reservas'][i]}</span>
      <input type="number" min={k==='count'||k==='minutes'?1:k==='blank'||k==='pass'?-1000:0} max={k==='count'?500:k==='reserves'?50:1440} step={k==='count'||k==='reserves'?1:'any'} value={config[k]} onChange={e=>set(k,+e.target.value)}/></label>)}</div>
    <details><summary>Distribución por temas</summary>{visibleTopics(data).map(t=><label className="field" key={t.id}><span>{t.title}</span><input type="number" min="0" max={config.count} value={config.distribution[t.id]??0} onChange={e=>setConfig(c=>({...c,distribution:{...c.distribution,[t.id]:+e.target.value}}))}/></label>)}</details>
    {error&&<p className="warning">{error}</p>}<div className="form-footer"><button className="primary" onClick={start}>Iniciar simulacro <ArrowRight size={16}/></button></div>
  </div>
}
function Session({run,onClose}:{run:Run;onClose:()=>void}) {
  const {data,update,open,notify}=useApp()
  const all=[...run.questions,...run.reserves]
  const [index,setIndex]=useState(0), [answers,setAnswers]=useState<(number|null)[]>(all.map(()=>null))
  const [confidence,setConfidence]=useState<Confidence[]>(all.map(()=> 'unsure'))
  const [marked,setMarked]=useState<boolean[]>(all.map(()=>false)), [revealed,setRevealed]=useState<boolean[]>(all.map(()=>false))
  const [active,setActive]=useState<number[]>(run.questions.map((_,i)=>i))
  const [finished,setFinished]=useState(false), [now,setNow]=useState(Date.now())
  const times=useRef<number[]>(all.map(()=>0)), entered=useRef(Date.now()), done=useRef(false)
  const q=all[index], limit=run.config.minutes===1440?0:run.config.minutes*60000
  const remaining=limit-(now-run.started)
  function switchTo(i:number) {times.current[index]+=Date.now()-entered.current;entered.current=Date.now();setIndex(i)}
  function finish() {
    if(done.current)return
    done.current=true; times.current[index]+=Date.now()-entered.current
    const result=scoreExam(active.map(i=>answers[i]),active.map(i=>all[i]),run.config)
    update(d=>{
      active.forEach(i=>{
        const question=all[i]
        d.attempts.push({id:uid(),questionId:question.id,topicId:question.topicId,selected:answers[i],
          correct:answers[i]===null?null:answers[i]===question.correct,confidence:confidence[i],ms:times.current[i],at:nowISO(),mode:run.exam?'exam':'practice'})
      })
      d.sessions.push(recordSession((Date.now()-run.started)/60000,run.exam?'exam':'test'))
      if(run.exam)d.exams.push({id:uid(),at:nowISO(),callId:d.settings.activeCall,config:run.config,
        questionIds:active.map(i=>all[i].id),answers:active.map(i=>answers[i]),confidence:active.map(i=>confidence[i]),
        marked:active.map(i=>marked[i]),elapsed:(Date.now()-run.started)/1000,...result,reserveIds:run.reserves.map(q=>q.id)})
    })
    setFinished(true)
  }
  useEffect(()=>{
    if(finished||!limit)return
    const t=setInterval(()=>setNow(Date.now()),500)
    return ()=>clearInterval(t)
  },[finished,limit])
  useEffect(()=>{if(!finished&&limit&&remaining<=0)finish()},[now])
  const topic=data.topics.find(t=>t.id===q.topicId)
  const result=scoreExam(active.map(i=>answers[i]),active.map(i=>all[i]),run.config)
  if(finished)return <><Heading title="Resultado de la sesión" description="Tu progreso se ha guardado."/>
    <div className="metric-grid">{[['Aciertos',result.correct],['Errores',result.wrong],['En blanco',result.blank],['Puntuación',result.score.toFixed(2)]].map(([l,v])=><div className="metric" key={l}><small>{l}</small><strong>{v}</strong></div>)}</div>
    {run.exam&&<div className="panel"><h2>Informe</h2><p>{result.score>=run.config.pass?'Nota mínima alcanzada':'Por debajo de la nota mínima'} · {active.length} preguntas</p>
      <div className="line"><span>Penalización total</span><strong>{(result.wrong*run.config.penalty).toFixed(2)}</strong></div>
      <div className="line"><span>Tiempo medio</span><strong>{Math.round((now-run.started)/1000/active.length)} s</strong></div>
      <div className="line"><span>Errores con seguridad</span><strong>{active.filter(i=>confidence[i]==='sure'&&answers[i]!==null&&answers[i]!==all[i].correct).length}</strong></div>
      <div className="line"><span>Aciertos con dudas o al azar</span><strong>{active.filter(i=>confidence[i]!=='sure'&&answers[i]===all[i].correct).length}</strong></div>
      {data.exams.length>1&&<div className="line"><span>Variación respecto al anterior</span><strong>{(result.score-data.exams.at(-2)!.score).toFixed(2)}</strong></div>}
      <h3>Rendimiento por bloques</h3>
      {Array.from(new Set(active.map(i=>data.topics.find(t=>t.id===all[i].topicId)?.block??'Sin bloque'))).map(block=>{
        const ids=active.filter(i=>(data.topics.find(t=>t.id===all[i].topicId)?.block??'Sin bloque')===block)
        const wrong=ids.filter(i=>answers[i]!==null&&answers[i]!==all[i].correct).length
        return <div className="line" key={block}><span>{block}</span><strong>{ids.filter(i=>answers[i]===all[i].correct).length}/{ids.length} · {wrong} errores</strong></div>
      })}
      <h3>Temas para revisar</h3>
      {Array.from(new Set(active.map(i=>all[i].topicId))).map(id=>{const qs=active.map(i=>({q:all[i],i})).filter(x=>x.q.topicId===id);return <p key={id}>{data.topics.find(t=>t.id===id)?.title??'Tema'} · {qs.filter(x=>answers[x.i]===x.q.correct).length}/{qs.length} aciertos</p>})}</div>}
    {active.map((i,n)=>{const q=all[i];return <details className="panel result-row" key={q.id}><summary>{n+1}. {q.text} · {answers[i]===null?'En blanco':answers[i]===q.correct?'Correcta':'Incorrecta'}</summary>
      <p>Tu respuesta · {answers[i]===null?'En blanco':q.options[answers[i]!]}</p><p>Correcta · {q.options[q.correct]}</p><p>{q.explanation}</p></details>})}
    <button className="primary" onClick={onClose}>Volver a configurar</button></>
  return <><div className="session-top"><button className="secondary" onClick={()=>{if(confirm('¿Salir de la sesión sin guardar?'))onClose()}}><ArrowLeft size={16}/>Salir</button>
    <span>{limit>0&&<><Clock size={16}/> {clockText(remaining)}</>}</span></div>
    <div className="panel question-panel"><div className="question-meta"><span>{run.exam?'Simulacro':'Entrenamiento'} · Pregunta {index+1} de {all.length}</span>
      <button className={'icon-btn '+(marked[index]?'accent':'')} aria-label="Marcar pregunta" onClick={()=>setMarked(a=>a.map((v,i)=>i===index?!v:v))}><Flag size={19}/></button></div>
      <div className="progress"><i style={{width:(index+1)/all.length*100+'%'}}/></div>
      <h2>{q.text}</h2><p className="muted">{topic?.title??'Tema'}{index>=run.questions.length?' · Reserva':''}</p>
      {run.exam&&index>=run.questions.length&&<label className="field"><span>Sustituir una pregunta del examen por esta reserva</span>
        <select value={active.includes(index)?active.indexOf(index):''} onChange={e=>{const target=e.target.value;if(target!=='')setActive(a=>a.map((v,i)=>i===+target?index:v===index?i:v))}}>
          <option value="">Seleccionar pregunta a sustituir</option>{run.questions.map((x,i)=><option key={x.id} value={i}>Pregunta {i+1}</option>)}</select></label>}
      <div className="options">{q.options.map((o,i)=><button key={i} disabled={revealed[index]} className={'option '+(answers[index]===i?'chosen ':'')+(revealed[index]&&i===q.correct?'right ':'')+(revealed[index]&&answers[index]===i&&i!==q.correct?'wrong':'')}
        onClick={()=>setAnswers(a=>a.map((v,j)=>j===index?i:v))}><b>{String.fromCharCode(65+i)}</b>{o}</button>)}</div>
      <label className="field"><span>Seguridad</span><select value={confidence[index]} disabled={revealed[index]} onChange={e=>setConfidence(a=>a.map((v,i)=>i===index?e.target.value as Confidence:v))}>
        <option value="sure">Estoy seguro</option><option value="unsure">Tengo dudas</option><option value="guess">He respondido al azar</option></select></label>
      {!run.exam&&run.immediate&&!revealed[index]&&<button className="secondary" disabled={answers[index]===null} onClick={()=>setRevealed(a=>a.map((v,i)=>i===index?true:v))}><Check size={16}/>Comprobar</button>}
      {revealed[index]&&<div className="explanation"><strong>{answers[index]===q.correct?'Respuesta correcta':'Respuesta incorrecta'}</strong>
        <p>Correcta: {q.options[q.correct]}</p><p>{q.explanation||'Sin explicación registrada.'}</p>
        {q.reasons.map((r,i)=>r&&<p key={i}>{String.fromCharCode(65+i)} · {r}</p>)}
        <p className="muted">{q.source||'Sin fuente'} {q.page&&'· pág. '+q.page}</p></div>}
      <div className="inline-actions"><button className="secondary" onClick={()=>open({type:'note',id:q.id})}><Flag size={15}/>Anotar / reportar</button>
      <button className="secondary" onClick={()=>{if(!data.cards.some(c=>c.front===q.text)){update(d=>{d.cards.push({id:uid(),topicId:q.topicId,front:q.text,back:q.options[q.correct]+'\n'+q.explanation,source:q.source,page:q.page,due:'',schedule:'',lastReview:'',updated:nowISO()})});notify('Guardada como tarjeta de repaso.')}else notify('Esta pregunta ya está guardada.')}}><Bookmark size={15}/>Guardar</button></div>
      <div className="form-footer"><button className="secondary" disabled={index===0} onClick={()=>switchTo(index-1)}>Anterior</button>
      <button className="secondary" onClick={()=>{setAnswers(a=>a.map((v,i)=>i===index?null:v));if(index<all.length-1)switchTo(index+1)}} disabled={revealed[index]}>Dejar en blanco</button>
      {index<all.length-1?<button className="primary" onClick={()=>switchTo(index+1)}>Siguiente <ArrowRight size={16}/></button>:
      <button className="primary" onClick={()=>{if(confirm('¿Finalizar y guardar la sesión?'))finish()}}>Finalizar</button>}</div>
    </div>
    <div className="panel question-nav"><h3>Navegación</h3><div>{all.map((x,i)=><button key={x.id} className={index===i?'active':answers[i]!==null?'answered':''} onClick={()=>switchTo(i)}>{i+1}{marked[i]?' ⚑':''}</button>)}</div>
      <button className="secondary" onClick={()=>{if(confirm('¿Entregar ahora? Las preguntas sin responder quedarán en blanco.'))finish()}}>Entregar sesión</button></div>
  </>
}
function ExamHistory() {
  const {data}=useApp()
  return <div className="panel"><h2>Historial de simulacros</h2>{!data.exams.length?<Empty title="Sin simulacros" text="Tus resultados aparecerán aquí al finalizar uno."/>:
    [...data.exams].reverse().map(e=><div className="line" key={e.id}><span>{new Date(e.at).toLocaleDateString('es-ES')} · {e.correct} aciertos · {e.wrong} errores</span><strong>{e.score.toFixed(2)} puntos</strong></div>)}</div>
}
