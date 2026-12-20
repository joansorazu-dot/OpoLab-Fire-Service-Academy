import { visibleQuestions, type AppData, type Question } from './model'

export const trainingPromptScope = (data:AppData) => data.settings.activeCall ? 'call:'+data.settings.activeCall : 'all'

export function trainingPromptPool(data:AppData):Question[] {
  const eligible=(q:Question)=>q.kind!=='ai'||q.reviewed
  const active=visibleQuestions(data).filter(eligible)
  if(active.length)return active
  // An empty or removed convocatoria must not hide the routine altogether.
  const topics=new Set(data.topics.map(t=>t.id))
  return data.questions.filter(q=>topics.has(q.topicId)&&eligible(q))
}

export function pickTrainingPrompt(data:AppData,random:()=>number=Math.random):Question|undefined {
  const pool=trainingPromptPool(data)
  if(!pool.length)return undefined
  const saved=data.settings.trainingPrompts[trainingPromptScope(data)]
  const pending=pool.find(q=>q.id===saved?.pendingId)
  if(pending)return pending
  const recent=new Set(saved?.recentCorrectIds??[])
  const fresh=pool.filter(q=>!recent.has(q.id))
  const candidates=fresh.length?fresh:pool
  const latest=new Map<string,boolean>()
  for(const a of [...data.attempts].sort((a,b)=>a.at.localeCompare(b.at))) {
    if(a.correct!==null)latest.set(a.questionId,a.correct)
  }
  const weights=candidates.map(q=>latest.get(q.id)===false?7:latest.has(q.id)?1:3)
  let draw=Math.max(0,Math.min(1,random()))*weights.reduce((a,b)=>a+b,0)
  for(let i=0;i<candidates.length;i++){
    draw-=weights[i]
    if(draw<0)return candidates[i]
  }
  return candidates.at(-1)
}

export function setTrainingPrompt(data:AppData,scope:string,id:string) {
  const previous=data.settings.trainingPrompts[scope]
  data.settings.trainingPrompts[scope]={pendingId:id,recentCorrectIds:previous?.recentCorrectIds??[]}
}

export function finishTrainingPrompt(data:AppData,scope:string,id:string,correct:boolean) {
  const previous=data.settings.trainingPrompts[scope]
  const recent=previous?.recentCorrectIds??[]
  data.settings.trainingPrompts[scope]={
    pendingId:correct?'':id,
    recentCorrectIds:correct?[id,...recent.filter(x=>x!==id)].slice(0,12):recent
  }
}
