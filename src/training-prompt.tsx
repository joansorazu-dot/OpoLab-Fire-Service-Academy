import { useEffect, useRef } from 'react'
import { Check, Plus, RotateCcw, Target } from 'lucide-react'
import { finishTrainingPrompt, pickTrainingPrompt, setTrainingPrompt, trainingPromptPool, trainingPromptScope } from './training-routine'
import { useTrainingVisit } from './training-visit'
import { recordSession, shuffle } from './engine'
import { nowISO, uid } from './model'
import { useApp } from './ui'

export function TrainingPrompt() {
  const {data,update,open}=useApp()
  const {visit,setVisit}=useTrainingVisit()
  const scope=trainingPromptScope(data)
  const current=visit?.scope===scope&&data.questions.some(q=>q.id===visit.id)?visit:null
  const q=data.questions.find(x=>x.id===current?.id)
  const submitted=useRef(false)

  useEffect(()=>{
    if(current)return
    const next=pickTrainingPrompt(data)
    if(!next)return
    setVisit({scope,id:next.id,order:shuffle(next.options.map((_,i)=>i)),selected:null,checked:false,started:Date.now()})
    if(data.settings.trainingPrompts[scope]?.pendingId!==next.id)update(d=>setTrainingPrompt(d,scope,next.id))
  },[current,data,scope,setVisit,update])

  if(!q||!current) {
    if(trainingPromptPool(data).length)return null
    return <section className="panel training-prompt" aria-label="Pregunta de inicio">
      <div className="prompt-heading"><div className="metric-icon"><Target size={19}/></div>
        <div><div className="eyebrow">Rutina de entrenamiento</div><h2>Pregunta de inicio</h2></div></div>
      <p className="muted">Aún no hay preguntas disponibles en tu banco.</p>
      <button className="secondary" onClick={()=>open({type:'question'})}><Plus size={16}/>Añadir pregunta</button>
    </section>
  }
  const {selected,checked,order}=current
  const correct=selected===q.correct
  function check() {
    if(selected===null||checked||submitted.current||!q||!current)return
    submitted.current=true
    const ms=Math.max(0,Date.now()-current.started)
    setVisit({...current,checked:true})
    update(d=>{
      finishTrainingPrompt(d,scope,q.id,selected===q.correct)
      d.attempts.push({id:uid(),questionId:q.id,topicId:q.topicId,selected,correct:selected===q.correct,
        confidence:'unsure',ms,at:nowISO(),mode:'practice'})
      d.sessions.push(recordSession(ms/60000,'pregunta de inicio',q.topicId))
    })
  }
  function retry() {
    if(!current||!q)return
    submitted.current=false
    setVisit({...current,selected:null,checked:false,started:Date.now(),order:shuffle(q.options.map((_,i)=>i))})
  }
  return <section className="panel training-prompt" aria-label="Pregunta de inicio">
    <div className="prompt-heading"><div className="metric-icon"><Target size={19}/></div>
      <div><div className="eyebrow">Rutina de entrenamiento</div><h2>Pregunta de inicio</h2></div>
    </div>
    <p className="muted">{data.topics.find(t=>t.id===q.topicId)?.title??'Temario activo'} · Se repetirá hasta que la aciertes.</p>
    <h3>{q.text}</h3>
    <div className="options">{order.map((i,n)=><button key={i} disabled={checked}
      className={'option '+(selected===i?'chosen ':'')+(checked&&i===q.correct?'right ':'')+(checked&&selected===i&&!correct?'wrong':'')}
      onClick={()=>{if(!checked)setVisit({...current,selected:i})}}><b>{String.fromCharCode(65+n)}</b>{q.options[i]}</button>)}</div>
    {!checked&&<button className="secondary" disabled={selected===null} onClick={check}><Check size={16}/>Comprobar respuesta</button>}
    {checked&&<div className={'prompt-feedback '+(correct?'success':'warning')} role="status">
      <strong>{correct?'Correcta. La próxima vez tendrás otra pregunta.':'Incorrecta. Esta pregunta volverá a aparecer.'}</strong>
      {!correct&&<p>Respuesta correcta · {q.options[q.correct]}</p>}
      {q.explanation&&<p>{q.explanation}</p>}
      {!correct&&<button className="secondary" onClick={retry}><RotateCcw size={15}/>Intentar de nuevo</button>}
    </div>}
  </section>
}
