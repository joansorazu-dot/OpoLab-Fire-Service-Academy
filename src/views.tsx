import { useMemo, useState } from 'react'
import { Activity, ArrowRight, BookOpen, CalendarDays, Check, ChevronRight, Clock, FileQuestion, Flame, Layers, ListChecks, Pencil, Plus, RotateCcw, Target, Timer, TrendingUp } from 'lucide-react'
import { AddButton, Empty, Heading, formatDate, percent, useApp, type View } from './ui'
import { addDays, localDay, uid, visibleCards, visibleQuestions, visibleTopics, type PlanTask } from './model'
import { dailyPlan, errorIds, isDue, mastery, masteryLabel, recovered, reviewCard, Rating, shuffle, weeklyMinutes } from './engine'
import { lessonForTopic } from './study-library'
import { TrainingPrompt } from './training-prompt'

const taskViews:Record<PlanTask['kind'],View>={study:'syllabus',review:'review',test:'training',exam:'exams',errors:'errors'}
export function Home() {
  const {data,go,launch,open,update}=useApp()
  const topics=visibleTopics(data), qs=visibleQuestions(data), cards=visibleCards(data)
  const ids=new Set(qs.map(q=>q.id)), attempts=data.attempts.filter(a=>ids.has(a.questionId)&&a.correct!==null)
  const assessed=topics.map(t=>mastery(t.id,data)).filter((x):x is number=>x!==null)
  const level=assessed.length?Math.round(assessed.reduce((a,b)=>a+b,0)/assessed.length):null
  const read=topics.length?Math.round(topics.filter(t=>t.read).length/topics.length*100):null
  const accuracy=attempts.length?Math.round(attempts.filter(a=>a.correct).length/attempts.length*100):null
  const due=cards.filter(c=>isDue(c)).length, tasks=dailyPlan(data)
  const weak=[...topics].sort((a,b)=>(mastery(a.id,data)??-1)-(mastery(b.id,data)??-1)).slice(0,4)
  const examDate=data.calls.find(c=>c.id===data.settings.activeCall)?.examDate||data.settings.examDate
  const start=()=>{const t=tasks.find(t=>!t.done);if(!t){go('plan');return}
    if(t.kind==='study')open({type:'timer',topicId:t.topicId})
    else if(t.kind==='test'||t.kind==='errors')launch({mode:t.kind==='errors'?'weak':'adaptive',topicId:t.topicId})
    else if(t.kind==='exam')launch({mode:'exam'})
    else go(taskViews[t.kind])}
  return <>
    <Heading eyebrow="Panel de preparación" title="Inicio" description="Tu estado de preparación y las prioridades de hoy."/>
    <div className="hero">
      <div className="hero-content"><div className="eyebrow"><span className="live-dot"/> PLAN DEL DÍA</div>
        <h2>Tu misión de hoy</h2><p>{tasks.length?'Una sesión basada en tus repasos, errores y dominio del temario.':'Selecciona una convocatoria en Temario y empieza a estudiar para crear tu plan personalizado.'}</p>
        <button className="primary" onClick={tasks.length?start:()=>go('syllabus')}>{tasks.length?'Comenzar sesión de estudio':'Añadir temario'} <ArrowRight size={17}/></button>
      </div>
      <div className="hero-aside"><Flame size={60} strokeWidth={1.2}/><span>OPO­LAB / ACADEMY</span></div>
    </div>
    <TrainingPrompt/>
    <div className="metric-grid">
      {[{label:'Dominio estimado',v:percent(level),icon:<Target size={18}/>,sub:level===null?'Sin evaluar':masteryLabel(level)},
        {label:'Temario leído',v:percent(read),icon:<BookOpen size={18}/>,sub:topics.length+' temas registrados'},
        {label:'Precisión',v:percent(accuracy),icon:<Activity size={18}/>,sub:attempts.length+' respuestas'},
        {label:'Estudio semanal',v:Math.round(weeklyMinutes(data))+' min',icon:<Clock size={18}/>,sub:'Tiempo registrado'}].map(m=>
        <div className="metric" key={m.label}><div className="metric-icon">{m.icon}</div><small>{m.label}</small><strong>{m.v}</strong><span>{m.sub}</span></div>)}
    </div>
    <div className="dashboard-grid">
      <section className="panel"><div className="section-head"><div><div className="eyebrow">Plan adaptativo</div><h2>Actividades de hoy</h2></div><ListChecks size={20}/></div>
        {tasks.length?tasks.map(t=><div className="task-row" key={t.id}><button className={'task-check '+(t.done?'checked':'')} aria-label="Cambiar estado" onClick={()=>update(d=>{
          const existing=d.tasks.find(x=>x.id===t.id);if(existing)existing.done=!existing.done;else d.tasks.push({...t,done:true})
        })}>{t.done&&<Check size={14}/>}</button><div><strong>{t.title}</strong><small>{t.minutes} min · {t.kind==='review'?'Repaso':t.kind==='errors'?'Errores':t.kind==='test'?'Test':'Estudio'}</small></div></div>):
        <div className="quiet">Todavía no hay actividades. Empieza por registrar un tema.</div>}
        <button className="text-link" onClick={()=>go('plan')}>Ver planificación <ChevronRight size={16}/></button>
      </section>
      <section className="panel"><div className="section-head"><div><div className="eyebrow">Actividad</div><h2>Últimos 7 días</h2></div><TrendingUp size={20}/></div>
        <ActivityChart/><button className="text-link" onClick={()=>go('stats')}>Ver estadísticas <ChevronRight size={16}/></button></section>
      <section className="panel"><div className="section-head"><h2>Temas prioritarios</h2><Target size={20}/></div>
        {weak.length?weak.map(t=><div className="line" key={t.id}><span>{t.title}</span><span className="tag">{masteryLabel(mastery(t.id,data))}</span></div>):<div className="quiet">Sin temas evaluados todavía.</div>}
        <button className="text-link" onClick={()=>go('syllabus')}>Abrir temario <ChevronRight size={16}/></button></section>
      <section className="panel"><div className="section-head"><h2>Próximos hitos</h2><CalendarDays size={20}/></div>
        <div className="line"><span>Repasos pendientes</span><strong>{due}</strong></div><div className="line"><span>Próximo examen</span><strong>{examDate?formatDate(examDate):'Sin fecha'}</strong></div>
        <button className="text-link" onClick={()=>go(due?'review':'calls')}>{due?'Ir al repaso':'Ver convocatorias'} <ChevronRight size={16}/></button></section>
    </div>
    {!qs.length&&<div className="onboard"><FileQuestion size={20}/><span>Tu banco de preguntas está vacío.</span><button className="secondary" onClick={()=>open({type:'question'})}><Plus size={16}/>Añadir pregunta</button></div>}
  </>
}
function ActivityChart() {
  const {data}=useApp()
  const days=Array.from({length:7},(_,i)=>addDays(localDay(),i-6))
  const mins=days.map(day=>data.sessions.filter(s=>localDay(new Date(s.at))===day).reduce((n,s)=>n+s.minutes,0))
  const max=Math.max(1,...mins)
  return <div className="bar-chart" aria-label="Minutos de estudio en los últimos siete días">{days.map((day,i)=><div className="bar-item" key={day}>
    <span>{Math.round(mins[i])||'·'}</span><i style={{height:Math.max(3,mins[i]/max*85)+'px'}}/><small>{new Date(day+'T12:00:00').toLocaleDateString('es-ES',{weekday:'short'})}</small></div>)}</div>
}
export function Syllabus() {
  const {data,open,update,study}=useApp()
  const [search,setSearch]=useState(''), [tab,setTab]=useState<'topics'|'questions'|'cards'>('topics')
  const topics=visibleTopics(data).filter(t=>{
    const lesson=lessonForTopic(t.id,t.title)
    return (t.title+' '+t.block+' '+t.notes+' '+(lesson?.sections.flat().join(' ')??'')).toLowerCase().includes(search.toLowerCase())
  })
  const qs=visibleQuestions(data).filter(q=>q.text.toLowerCase().includes(search.toLowerCase()))
  const cards=visibleCards(data).filter(c=>(c.front+' '+c.back).toLowerCase().includes(search.toLowerCase()))
  return <><Heading eyebrow="Biblioteca" title="Temario" description="Organiza tus temas, fuentes y materiales de estudio.">
    {tab==='topics'&&<button className="secondary" onClick={()=>open({type:'topicimport'})}>Importar temario</button>}
    <AddButton onClick={()=>open({type:tab==='topics'?'topic':tab==='questions'?'question':'card'})}>{tab==='topics'?'Nuevo tema':tab==='questions'?'Nueva pregunta':'Nueva tarjeta'}</AddButton></Heading>
    <div className="toolbar"><div className="tabs">{(['topics','questions','cards'] as const).map((v,i)=><button className={tab===v?'active':''} key={v} onClick={()=>setTab(v)}>{['Temas','Preguntas','Tarjetas'][i]}</button>)}</div>
      <select aria-label="Convocatoria de estudio" value={data.settings.activeCall} onChange={e=>update(d=>{d.settings.activeCall=e.target.value})}><option value="">Todas las convocatorias</option>{data.calls.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <input className="search" placeholder="Buscar en la biblioteca…" value={search} onChange={e=>setSearch(e.target.value)}/>
      {tab==='questions'&&<button className="secondary" onClick={()=>open({type:'bank'})}>Importar / exportar</button>}</div>
    {tab==='topics'&&(!topics.length?<Empty title="Sin temas disponibles" text="Crea un tema para guardar apuntes, documentos y preguntas." action="Nuevo tema" onAction={()=>open({type:'topic'})}/>:
      [...new Set(topics.map(t=>t.block))].map(block=><section className="panel library-group" key={block}><div className="section-head"><h2><Layers size={18}/> {block}</h2></div>
        {topics.filter(t=>t.block===block).sort((a,b)=>Number(!!a.parentId)-Number(!!b.parentId)).map(t=><div className={'topic-row '+(t.parentId?'nested':'')} key={t.id}>
          <button className="topic-open" onClick={()=>study(t.id)}><BookOpen size={19}/>
            <span><strong>{t.title}</strong><small>{data.calls.find(c=>c.id===t.callId)?.name||'Sin convocatoria'} · {t.read?'Leído':'Sin leer'} · {masteryLabel(mastery(t.id,data))} · {data.questions.filter(q=>q.topicId===t.id).length} preguntas</small></span><ChevronRight size={17}/>
          </button><button className="icon-btn" aria-label={'Editar '+t.title} onClick={()=>open({type:'topic',id:t.id})}><Pencil size={16}/></button>
        </div>)}</section>))}
    {tab==='questions'&&(!qs.length?<Empty title="Banco vacío" text="Añade preguntas manualmente o importa un archivo." action="Nueva pregunta" onAction={()=>open({type:'question'})}/>:
      <div className="panel">{qs.map(q=><button className="library-row" key={q.id} onClick={()=>open({type:'question',id:q.id})}><div><strong>{q.text}</strong><small>{data.topics.find(t=>t.id===q.topicId)?.title} · {q.kind==='official'?'Oficial':q.kind==='ai'?'IA':'Práctica'}</small></div><Pencil size={16}/></button>)}</div>)}
    {tab==='cards'&&(!cards.length?<Empty title="Sin tarjetas" text="Crea tarjetas para programar repasos espaciados." action="Nueva tarjeta" onAction={()=>open({type:'card'})}/>:
      <div className="panel">{cards.map(c=><button className="library-row" key={c.id} onClick={()=>open({type:'card',id:c.id})}><div><strong>{c.front}</strong><small>{data.topics.find(t=>t.id===c.topicId)?.title} · {c.due?'Próximo '+formatDate(c.due):'Pendiente'}</small></div><Pencil size={16}/></button>)}</div>)}
  </>
}
export function Review() {
  const {data,update,open,notify}=useApp()
  const [current,setCurrent]=useState(''),[revealed,setRevealed]=useState(false),[all,setAll]=useState(false)
  const cards=visibleCards(data), due=cards.filter(c=>isDue(c)), queue=all?cards:due
  const card=queue.find(c=>c.id===current)??queue[0]
  function rate(r:typeof Rating[keyof typeof Rating]) {
    if(!card)return
    update(d=>{d.cards=d.cards.map(c=>c.id===card.id?reviewCard(c,r as typeof Rating.Again):c)})
    const next=queue.find(c=>c.id!==card.id);setCurrent(next?.id??'');setRevealed(false);notify('Repaso guardado.')
  }
  return <><Heading eyebrow="Repetición espaciada" title="Repaso inteligente" description={due.length+' tarjetas pendientes hoy · '+(cards.length-due.length)+' programadas.'}>
    <AddButton onClick={()=>open({type:'card'})}>Nueva tarjeta</AddButton></Heading>
    <div className="toolbar"><div className="tabs"><button className={!all?'active':''} onClick={()=>{setAll(false);setRevealed(false)}}>Pendientes</button><button className={all?'active':''} onClick={()=>{setAll(true);setRevealed(false)}}>Todas</button></div></div>
    {!card?<Empty title="Sin tarjetas pendientes" text={cards.length?'Tus próximos repasos están programados.':'Crea tarjetas desde el temario para empezar.'}/>:
      <div className="panel review-card"><div className="eyebrow">{data.topics.find(t=>t.id===card.topicId)?.title} · TARJETA</div><h2>{card.front}</h2>
        {revealed?<><div className="answer-text">{card.back}</div><div className="rating-grid">{[Rating.Again,Rating.Hard,Rating.Good,Rating.Easy].map((r,i)=><button className={'rating r'+i} key={r} onClick={()=>rate(r)}>{['No lo recordaba','Difícil','Bien','Fácil'][i]}</button>)}</div></>:
        <button className="primary" onClick={()=>setRevealed(true)}>Mostrar respuesta</button>}</div>}
    <section className="panel"><h2>Próximos repasos</h2>{cards.filter(c=>c.due&&!isDue(c)).sort((a,b)=>a.due.localeCompare(b.due)).slice(0,10).map(c=><div className="line" key={c.id}><span>{c.front}</span><small>{formatDate(c.due)}</small></div>)}
      {!cards.some(c=>c.due&&!isDue(c))&&<p className="muted">No hay repasos futuros programados.</p>}</section>
  </>
}
export function Errors() {
  const {data,open,launch}=useApp()
  const [pending,setPending]=useState(true)
  const ids=errorIds(data), qs=visibleQuestions(data).filter(q=>ids.includes(q.id)&&(!pending||!recovered(q.id,data.attempts)))
  return <><Heading eyebrow="Recuperación activa" title="Cuaderno de errores" description="Revisa los fallos y comprueba su recuperación con el tiempo.">
    <button className="primary" onClick={()=>launch({mode:'weak'})}><RotateCcw size={16}/>Eliminar debilidades</button></Heading>
    <div className="tabs"><button className={pending?'active':''} onClick={()=>setPending(true)}>Pendientes</button><button className={!pending?'active':''} onClick={()=>setPending(false)}>Todos</button></div>
    {!qs.length?<Empty title="Sin errores en esta vista" text="Los errores de tus sesiones se registrarán automáticamente."/>:qs.map(q=>{
      const a=data.attempts.filter(x=>x.questionId===q.id&&x.correct!==null).sort((a,b)=>a.at.localeCompare(b.at)), last=a.at(-1), note=data.errors.find(e=>e.questionId===q.id)
      return <details className="panel error-entry" key={q.id}><summary><span className="tag bad">{recovered(q.id,data.attempts)?'Recuperado':'Pendiente'}</span> {q.text}</summary>
        <p className="muted">{data.topics.find(t=>t.id===q.topicId)?.title} · {a.filter(x=>!x.correct).length} fallos · {last&&formatDate(last.at)}</p>
        <p>Correcta · {q.options[q.correct]}</p><p>{q.explanation}</p><p>Última seguridad · {last?.confidence==='sure'?'Seguro':last?.confidence==='guess'?'Azar':'Con dudas'}</p>
        {note&&<p>{note.cause} · {note.note}</p>}<button className="secondary" onClick={()=>open({type:'note',id:q.id})}>Editar anotación</button></details>
    })}
  </>
}
export function Statistics() {
  const {data}=useApp()
  const [period,setPeriod]=useState(30)
  const start=addDays(localDay(),-period+1), qs=visibleQuestions(data), ids=new Set(qs.map(q=>q.id))
  const attempts=data.attempts.filter(a=>ids.has(a.questionId)&&localDay(new Date(a.at))>=start&&a.correct!==null)
  const correct=attempts.filter(a=>a.correct).length
  const sure=attempts.filter(a=>a.confidence==='sure'), uncertain=attempts.filter(a=>a.confidence!=='sure')
  const priorStart=addDays(start,-period), prior=data.attempts.filter(a=>ids.has(a.questionId)&&a.correct!==null&&localDay(new Date(a.at))>=priorStart&&localDay(new Date(a.at))<start)
  const ratio=(n:number,d:number)=>d?Math.round(n/d*100)+' %':'Sin datos'
  const sessions=data.sessions.filter(s=>localDay(new Date(s.at))>=start)
  const minutes=sessions.reduce((n,s)=>n+s.minutes,0)
  const avg=attempts.length?Math.round(attempts.reduce((n,a)=>n+a.ms,0)/attempts.length/1000):null
  const topics=visibleTopics(data)
  const activity=Array.from({length:28},(_,i)=>addDays(localDay(),i-27))
  return <><Heading eyebrow="Análisis" title="Estadísticas" description="Indicadores calculados a partir de tus sesiones y respuestas."/>
    <div className="tabs">{[7,30,90].map(n=><button key={n} className={period===n?'active':''} onClick={()=>setPeriod(n)}>{n} días</button>)}</div>
    <div className="metric-grid">{[['Precisión',ratio(correct,attempts.length)],['Respuestas',attempts.length],['Estudio',Math.round(minutes)+' min'],['Tiempo medio',avg===null?'—':avg+' s']].map(([l,v])=><div className="metric" key={l}><small>{l}</small><strong>{v}</strong></div>)}</div>
    <div className="dashboard-grid"><section className="panel"><h2>Actividad reciente</h2><ActivityChart/></section>
      <section className="panel"><h2>Precisión y seguridad</h2><div className="line"><span>Con seguridad</span><strong>{ratio(sure.filter(a=>a.correct).length,sure.length)}</strong></div>
        <div className="line"><span>Con dudas o al azar</span><strong>{ratio(uncertain.filter(a=>a.correct).length,uncertain.length)}</strong></div>
        <div className="line"><span>Periodo anterior</span><strong>{ratio(prior.filter(a=>a.correct).length,prior.length)}</strong></div></section>
      <section className="panel"><h2>Mapa de conocimientos</h2><p className="muted">Estimaciones orientativas según tus respuestas. Los temas sin evidencia quedan sin evaluar.</p>
        {topics.length?topics.map(t=>{const m=mastery(t.id,data);return <div className="heat-row" key={t.id}><span>{t.title}</span><b className={'heat h'+(m===null?'none':Math.floor(m/25))}>{m===null?'—':m+' %'}</b></div>}):<p>Sin temas registrados.</p>}</section>
      <section className="panel"><h2>Calendario de actividad</h2><div className="heat-calendar">{activity.map(day=>{const n=data.sessions.filter(s=>localDay(new Date(s.at))===day).reduce((a,s)=>a+s.minutes,0);return <span key={day} title={day+' · '+Math.round(n)+' min'} className={'heat h'+(n?Math.min(3,Math.ceil(n/30)-1):'none')}/>})}</div>
        <h3>Simulacros</h3>{data.exams.length?[...data.exams].reverse().slice(0,8).map(e=><div className="line" key={e.id}><span>{formatDate(e.at)}</span><strong>{e.score.toFixed(2)}</strong></div>):<p className="muted">Sin simulacros registrados.</p>}</section></div>
  </>
}
export function Planning() {
  const {data,update,open,go,launch,notify}=useApp()
  const [date,setDate]=useState(localDay()),[month,setMonth]=useState(false)
  const start=month?date.slice(0,7)+'-01':addDays(date,-((new Date(date+'T12:00:00').getDay()+6)%7))
  const days=useMemo(()=>{
    const count=month?new Date(Number(date.slice(0,4)),Number(date.slice(5,7)),0).getDate():7
    return Array.from({length:count},(_,i)=>addDays(start,i))
  },[date,month,start])
  const plans=useMemo(()=>new Map(days.map(day=>[day,dailyPlan(data,day)])),[data,days])
  function act(t:PlanTask){if(t.kind==='test'||t.kind==='errors')launch({mode:t.kind==='errors'?'weak':'adaptive',topicId:t.topicId});else go(taskViews[t.kind])}
  return <><Heading eyebrow="Organización" title="Planificación" description="Organiza sesiones y ajusta tu carga semanal.">
    <AddButton onClick={()=>open({type:'task'})}>Nueva tarea</AddButton></Heading>
    <div className="panel"><h2>Disponibilidad</h2><div className="form-grid">
      <label className="field"><span>Fecha de examen</span><input type="date" value={data.settings.examDate} onChange={e=>update(d=>{d.settings.examDate=e.target.value})}/></label>
      <label className="field"><span>Horas por semana</span><input type="number" min="0" max="168" value={data.settings.hours} onChange={e=>update(d=>{d.settings.hours=Math.min(168,Math.max(0,+e.target.value))})}/></label>
      <label className="field"><span>Duración de sesión (min)</span><input type="number" min="5" max="240" value={data.settings.sessionMinutes} onChange={e=>update(d=>{d.settings.sessionMinutes=Math.min(240,Math.max(5,+e.target.value))})}/></label></div>
      <div className="inline-actions">{['D','L','M','X','J','V','S'].map((day,i)=><button key={i} className={'day-btn '+(data.settings.days.includes(i)?'active':'')} onClick={()=>update(d=>{d.settings.days=d.settings.days.includes(i)?d.settings.days.filter(x=>x!==i):[...d.settings.days,i]})}>{day}</button>)}</div>
    </div>
    <div className="toolbar"><div className="tabs"><button className={!month?'active':''} onClick={()=>setMonth(false)}>Semana</button><button className={month?'active':''} onClick={()=>setMonth(true)}>30 días</button></div>
      <input type="date" value={date} onChange={e=>setDate(e.target.value||localDay())}/></div>
    <div className="panel"><div className="section-head"><h2>Agenda</h2><button className="secondary" onClick={()=>open({type:'timer'})}><Timer size={16}/>Temporizador</button></div>
      {days.map(day=>{
        const list=plans.get(day)??[]
        return <div className="agenda-day" key={day}><h3>{formatDate(day)}</h3>{list.length?list.map(t=><div className="task-row" key={t.id}>
          <button className={'task-check '+(t.done?'checked':'')} onClick={()=>update(d=>{const e=d.tasks.find(x=>x.id===t.id);if(e)e.done=!e.done;else d.tasks.push({...t,done:true})})}>{t.done&&<Check size={14}/>}</button>
          <div className="grow"><strong>{t.title}</strong><small>{t.minutes} min</small></div>
          <button className="icon-btn" aria-label="Editar tarea" onClick={()=>{if(!data.tasks.some(x=>x.id===t.id))update(d=>{d.tasks.push(t)});open({type:'task',id:t.id})}}><Pencil size={16}/></button>
          <button className="icon-btn" aria-label="Abrir actividad" onClick={()=>act(t)}><ArrowRight size={16}/></button></div>):<p className="muted">Sin tareas guardadas.</p>}</div>})}
      <button className="text-link" onClick={()=>{update(d=>{for(const day of days){const plan=plans.get(day)??[];d.tasks.push(...plan.filter(t=>!d.tasks.some(x=>x.id===t.id)))} });notify('Prioridades del periodo guardadas.')}}>Guardar prioridades del periodo <ChevronRight size={16}/></button>
    </div>
    <div className="panel"><h2>Sesiones registradas</h2>{data.sessions.length?[...data.sessions].reverse().slice(0,12).map(s=><div className="line" key={s.id}><span>{formatDate(s.at)} · {s.kind}</span><strong>{Math.round(s.minutes)} min</strong></div>):<p className="muted">Sin sesiones registradas.</p>}</div>
  </>
}
export function Calls() {
  const {data,update,open}=useApp()
  const [newTask,setNewTask]=useState('')
  return <><Heading eyebrow="Administraciones" title="Convocatorias" description="Gestiona las bases y los datos oficiales de cada oposición.">
    <AddButton onClick={()=>open({type:'call'})}>Nueva convocatoria</AddButton></Heading>
    {!data.calls.length?<Empty title="Sin convocatorias" text="Registra una convocatoria de Gipuzkoa, Bizkaia u otra administración con su fuente oficial." action="Nueva convocatoria" onAction={()=>open({type:'call'})}/>:
    data.calls.map(c=><section className="panel" key={c.id}><div className="section-head"><div><div className="eyebrow">{c.authority||'Convocatoria'}</div><h2>{c.name}</h2></div>
      <button className="secondary" onClick={()=>open({type:'call',id:c.id})}><Pencil size={16}/>Editar</button></div>
      <div className="line"><span>Estado</span><strong>{c.status||'Sin indicar'}</strong></div>
      <div className="line"><span>Examen</span><strong>{formatDate(c.examDate)}</strong></div><div className="line"><span>Fuente</span><strong>{c.source}</strong></div>
      <div className="line"><span>Actualizado</span><strong>{formatDate(c.updated)}</strong></div>
      <button className={data.settings.activeCall===c.id?'secondary':'primary'} onClick={()=>update(d=>{d.settings.activeCall=d.settings.activeCall===c.id?'':c.id})}>{data.settings.activeCall===c.id?'Convocatoria activa · Quitar filtro':'Activar convocatoria'}</button>
      <h3>Trámites</h3>{c.checklist.map(item=><label className="check" key={item.id}><input type="checkbox" checked={item.done} onChange={()=>update(d=>{const x=d.calls.find(a=>a.id===c.id)?.checklist.find(a=>a.id===item.id);if(x)x.done=!x.done})}/>{item.text}</label>)}
      <form className="inline-actions" onSubmit={e=>{e.preventDefault();if(!newTask.trim())return;update(d=>{d.calls.find(a=>a.id===c.id)?.checklist.push({id:uid(),text:newTask.trim(),done:false})});setNewTask('')}}>
        <input placeholder="Nuevo trámite" value={newTask} onChange={e=>setNewTask(e.target.value)}/><button className="secondary">Añadir</button></form>
    </section>)}
  </>
}
