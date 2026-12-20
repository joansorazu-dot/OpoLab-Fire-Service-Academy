import { useEffect, useRef, useState } from 'react'
import { Check, RotateCcw, Target } from 'lucide-react'
import { finishTrainingPrompt, pickTrainingPrompt, setTrainingPrompt, trainingPromptScope } from './training-routine'
import { recordSession, shuffle } from './engine'
import { nowISO, uid } from './model'
import { useApp } from './ui'

export function TrainingPrompt() {
  const {data,update}=useApp()
  const scope=trainingPromptScope(data)
  const [id]=useState(()=>pickTrainingPrompt(data)?.id??'')
  const q=data.questions.find(x=>x.id===id)
  const [order,setOrder]=useState(()=>shuffle(q?.options.map((_,i)=>i)??[]))
  const [selected,setSelected]=useState<number|null>(null),[checked,setChecked]=useState(false)
  const started=useRef(Date.now()),submitted=useRef(false)

  useEffect(()=>{
    if(!id||data.settings.trainingPrompts[scope]?.pendingId===id)return
    update(d=>setTrainingPrompt(d,scope,id))
  },[id,scope,update])

  if(!q)return null
  const correct=selected===q.correct
  function check() {
    if(selected===null||submitted.current||!q)return
    submitted.current=true
    const ms=Math.max(0,Date.now()-started.current)
    setChecked(true)
    update(d=>{
      finishTrainingPrompt(d,scope,q.id,selected===q.correct)
      d.attempts.push({id:uid(),questionId:q.id,topicId:q.topicId,selected,correct:selected===q.correct,
        confidence:'unsure',ms,at:nowISO(),mode:'practice'})
      d.sessions.push(recordSession(ms/60000,'pregunta de inicio',q.topicId))
    })
  }
  function retry() {
    submitted.current=false;started.current=Date.now()
    setSelected(null);setChecked(false);setOrder(shuffle(q!.options.map((_,i)=>i)))
  }
  return <section className="panel training-prompt" aria-label="Pregunta de inicio">
    <div className="prompt-heading"><div className="metric-icon"><Target size={19}/></div>
      <div><div className="eyebrow">Rutina de entrenamiento</div><h2>Pregunta de inicio</h2></div>
    </div>
    <p className="muted">{data.topics.find(t=>t.id===q.topicId)?.title??'Temario activo'} · Se repetirá hasta que la aciertes.</p>
    <h3>{q.text}</h3>
    <div className="options">{order.map((i,n)=><button key={i} disabled={checked}
      className={'option '+(selected===i?'chosen ':'')+(checked&&i===q.correct?'right ':'')+(checked&&selected===i&&!correct?'wrong':'')}
      onClick={()=>setSelected(i)}><b>{String.fromCharCode(65+n)}</b>{q.options[i]}</button>)}</div>
    {!checked&&<button className="secondary" disabled={selected===null} onClick={check}><Check size={16}/>Comprobar respuesta</button>}
    {checked&&<div className={'prompt-feedback '+(correct?'success':'warning')} role="status">
      <strong>{correct?'Correcta. La próxima vez tendrás otra pregunta.':'Incorrecta. Esta pregunta volverá a aparecer.'}</strong>
      {!correct&&<p>Respuesta correcta · {q.options[q.correct]}</p>}
      {q.explanation&&<p>{q.explanation}</p>}
      {!correct&&<button className="secondary" onClick={retry}><RotateCcw size={15}/>Intentar de nuevo</button>}
    </div>}
  </section>
}
