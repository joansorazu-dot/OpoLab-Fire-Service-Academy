import { createEmptyCard, fsrs, Rating, type Card, type Grade } from 'ts-fsrs'
import { addDays, localDay, nowISO, uid, visibleCards, visibleQuestions, visibleTopics,
  type AppData, type Attempt, type ExamConfig, type PlanTask, type Question, type StudyCard } from './model'

const scheduler = fsrs()
export function reviewCard(card: StudyCard, rating: Grade, at = new Date()): StudyCard {
  let state: Card = createEmptyCard(at)
  if (card.schedule) {
    try {
      const saved = JSON.parse(card.schedule)
      state = { ...saved, due: new Date(saved.due), last_review: saved.last_review ? new Date(saved.last_review) : undefined }
    } catch { state = createEmptyCard(at) }
  }
  const result = scheduler.next(state, at, rating).card
  return { ...card, schedule: JSON.stringify(result), due: result.due.toISOString(), lastReview: at.toISOString(), updated: at.toISOString() }
}
export { Rating }
export const isDue = (c: StudyCard, at = new Date()) => !c.due || new Date(c.due).getTime() <= at.getTime()
export const shuffle = <T>(items: T[]): T[] => {
  const a = [...items]
  for (let i=a.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]] }
  return a
}
export function scoreExam(answers: (number|null)[], questions: Question[], c: ExamConfig) {
  let correct=0, wrong=0, blank=0
  questions.forEach((q,i) => { if (answers[i] == null) blank++; else if (answers[i]===q.correct) correct++; else wrong++ })
  return { correct, wrong, blank, score: correct*c.correct - wrong*c.penalty + blank*c.blank }
}
export function examQuestions(pool: Question[], c: ExamConfig): Question[] {
  const out: Question[] = [], used = new Set<string>()
  if(!Number.isInteger(c.count)||!Number.isInteger(c.reserves)||c.count<1||c.reserves<0 ||
    Object.values(c.distribution).some(n=>!Number.isInteger(n)||n<0) ||
    Object.values(c.distribution).reduce((a,b)=>a+b,0)>c.count)return []
  for (const [topic, amount] of Object.entries(c.distribution)) {
    const candidates=shuffle(pool.filter(q => q.topicId===topic && !used.has(q.id)))
    if(candidates.length<amount)return []
    for (const q of candidates.slice(0, Math.floor(amount))) {
      if (out.length >= c.count) break
      out.push(q); used.add(q.id)
    }
  }
  for (const q of shuffle(pool.filter(q => !used.has(q.id)))) {
    if (out.length >= c.count+c.reserves) break
    out.push(q); used.add(q.id)
  }
  return out.length >= c.count+c.reserves ? [...shuffle(out.slice(0,c.count)), ...out.slice(c.count,c.count+c.reserves)] : []
}
export function recovered(questionId: string, attempts: Attempt[]) {
  const a = attempts.filter(x => x.questionId===questionId && x.correct!==null).sort((a,b)=>a.at.localeCompare(b.at))
  let last = -1
  for (let i=0;i<a.length;i++) if (a[i].correct===false) last=i
  if (last<0) return true
  const days = new Set(a.slice(last+1).filter(x=>x.correct && x.confidence==='sure').map(x=>localDay(new Date(x.at))))
  return days.size>=2
}
export function errorIds(d: AppData) {
  return [...new Set(d.attempts.filter(a=>a.correct===false).map(a=>a.questionId))]
}
export function mastery(topicId: string, d: AppData, now = Date.now()): number | null {
  const a=d.attempts.filter(x=>x.topicId===topicId && x.correct!==null)
  if (!a.length) return null
  const distinct = new Set(a.map(x=>x.questionId)).size
  const difficultyById=new Map(d.questions.map(q=>[q.id,q.difficulty]))
  const accuracy = a.reduce((n,x)=>{
    const difficulty=difficultyById.get(x.questionId)??2
    return n+(x.correct ? (x.confidence==='sure'?1:x.confidence==='unsure'?.75:.45)*(.9+.05*difficulty) : 0)
  },0)/a.length
  const evidence = Math.min(1, distinct/12) * Math.min(1, a.length/18)
  const age = Math.max(0,(now-Math.max(...a.map(x=>Date.parse(x.at))))/86400000)
  const recurring = errorIds(d).filter(id=>d.questions.some(q=>q.id===id && q.topicId===topicId) && !recovered(id,d.attempts)).length
  return Math.round(Math.max(0,Math.min(100, 100*accuracy*(.45+.55*evidence)*Math.max(.7,1-age/180)-Math.min(12,recurring*2))))
}
export const masteryLabel = (n: number | null) => n===null?'Sin evaluar':n<25?'Inicial':n<45?'Insuficiente':n<70?'En desarrollo':n<90?'Consolidado':'Dominio avanzado'
export function priorityQuestions(d: AppData): Question[] {
  const pool=visibleQuestions(d), errors=errorIds(d)
  const errorSet=new Set(errors), topicScores=new Map(visibleTopics(d).map(t=>[t.id,mastery(t.id,d)]))
  const scores=new Map<string,number>()
  const score=(q: Question) => {
    const a=d.attempts.filter(x=>x.questionId===q.id).sort((a,b)=>a.at.localeCompare(b.at))
    const last=a.at(-1), wrong=a.filter(x=>x.correct===false).length
    return (errorSet.has(q.id)&&!recovered(q.id,d.attempts)?40+wrong*5:0)
      + (100-(topicScores.get(q.topicId)??35))*.3
      + (!last?12:Math.min(15,Math.max(0,(Date.now()-Date.parse(last.at))/86400000)))
      + (last?.confidence==='guess'?8:last?.confidence==='unsure'?4:0)
  }
  pool.forEach(q=>scores.set(q.id,score(q)))
  return shuffle(pool).sort((a,b)=>(scores.get(b.id)??0)-(scores.get(a.id)??0))
}
export function dailyPlan(d: AppData, date=localDay()): PlanTask[] {
  const existing=d.tasks.filter(t=>t.date===date)
  const topics=visibleTopics(d), due=visibleCards(d).filter(c=>isDue(c)).length
  const ranked=[...topics].sort((a,b)=>(mastery(a.id,d)??-1)-(mastery(b.id,d)??-1))
  const day=new Date(date+'T12:00:00').getDay()
  const available=d.settings.days.includes(day)
  const budget=available?Math.floor(d.settings.hours*60/Math.max(1,d.settings.days.length)):0
  const dayIndex=[...d.settings.days].sort((a,b)=>(a+6)%7-(b+6)%7).indexOf(day)
  const weak=ranked.length?ranked[Math.max(0,dayIndex)%ranked.length]:undefined
  const errors=errorIds(d).filter(id=>!recovered(id,d.attempts) && visibleQuestions(d).some(q=>q.id===id)).length
  const candidates: Omit<PlanTask,'id'|'date'|'done'|'auto'>[] = []
  if (due) candidates.push({title:'Repasar '+due+' tarjetas pendientes',kind:'review',topicId:'',minutes:Math.min(25,Math.max(5,Math.ceil(due/3)))})
  if (errors) candidates.push({title:'Recuperar errores pendientes',kind:'errors',topicId:'',minutes:15})
  if (weak) {
    candidates.push({title:'Estudiar '+weak.title,kind:'study',topicId:weak.id,minutes:d.settings.sessionMinutes})
    if (visibleQuestions(d).some(q=>q.topicId===weak.id)) candidates.push({title:'Test de '+weak.title,kind:'test',topicId:weak.id,minutes:15})
  }
  if(dayIndex===d.settings.days.length-1 && visibleQuestions(d).length >= (d.calls.find(c=>c.id===d.settings.activeCall)?.config.count??20))
    candidates.push({title:'Simulacro de examen',kind:'exam',topicId:'',minutes:d.calls.find(c=>c.id===d.settings.activeCall)?.config.minutes??30})
  let remaining=Math.max(0,budget-existing.reduce((n,t)=>n+t.minutes,0))
  const generated:PlanTask[]=[]
  for(const c of candidates) {
    if(existing.some(t=>t.auto && t.kind===c.kind && t.topicId===c.topicId)||remaining<=0)continue
    const minutes=Math.min(c.minutes,remaining)
    if(c.kind==='exam'&&minutes<c.minutes)continue
    generated.push({...c,minutes,id:'auto-'+date+'-'+c.kind+'-'+c.topicId,date,done:false,auto:true})
    remaining-=minutes
  }
  return [...existing,...generated]
}
export function weeklyMinutes(d: AppData) {
  const start=addDays(localDay(),-((new Date().getDay()+6)%7))
  return d.sessions.filter(s=>localDay(new Date(s.at))>=start).reduce((n,s)=>n+s.minutes,0)
}
export const recordSession = (minutes: number, kind: string, topicId='') => ({ id:uid(), at:nowISO(), minutes, kind, topicId })
export function parseCSV(text: string): string[][] {
  const rows:string[][]=[]; let row:string[]=[], cell='', quoted=false
  for (let i=0;i<text.length;i++) {
    const ch=text[i]
    if (ch==='"') { if (quoted && text[i+1]==='"') { cell+='"'; i++ } else quoted=!quoted }
    else if (ch===',' && !quoted) { row.push(cell); cell='' }
    else if ((ch==='\n' || ch==='\r') && !quoted) {
      if (ch==='\r' && text[i+1]==='\n') i++
      row.push(cell); if (row.some(x=>x.trim())) rows.push(row); row=[]; cell=''
    } else cell+=ch
  }
  if (quoted) throw new Error('El CSV tiene una comilla sin cerrar.')
  row.push(cell); if (row.some(x=>x.trim())) rows.push(row)
  return rows
}
export function csvCell(value: string) { return '"' + value.replaceAll('"','""') + '"' }
