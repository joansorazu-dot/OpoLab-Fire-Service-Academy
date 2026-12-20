import { bizkaiaBases } from './bizkaia-seed'
import { bizTitles, lessonForTopic } from './study-library'
import type { AppData, Topic } from './model'

// Estos temas ya existían en la versión 2. Si el usuario los borró, se respeta.
const previous=new Set([3,4,5,6,7,8,9,10,11,14,15,19,38,39,40,41])

export function addStudyChapters(data:AppData):AppData {
  if(data.seedVersion>=3)return data
  const d=structuredClone(data)
  if(d.calls.some(c=>c.id==='seed-bizkaia')) {
    for(let n=1;n<=41;n++) {
      const id='bizkaia-2025-topic-'+n
      if(previous.has(n)||d.topics.some(t=>t.id===id))continue
      const lesson=lessonForTopic(id,'')
      if(!lesson)continue
      const updated=new Date().toISOString()
      const topic:Topic={id,callId:'seed-bizkaia',block:n<=15?'Normativa':n<=21?'Protección civil':n<=37?'Conocimientos técnicos':'Territorio',
        parentId:'',title:'B'+n+' · '+bizTitles[n],notes:lesson.lead,summary:lesson.lead,
        concepts:lesson.sections.map(s=>s[0]).join(' · '),source:bizkaiaBases,reviewed:'',read:false,
        annotation:'Capítulo de estudio propio basado en el anexo V de Bizkaia de 2025.',updated}
      d.topics.push(topic)
      const [text,answer,...wrong]=lesson.check, correct=n%4, options=[...wrong]
      options.splice(correct,0,answer)
      const qid='study-bizkaia-'+n+'-check'
      if(!d.questions.some(q=>q.id===qid))d.questions.push({id:qid,topicId:id,text,options,correct,
        explanation:answer+'. '+lesson.lead,reasons:[],difficulty:1,kind:'practice',source:bizkaiaBases,page:'Anexo V · B'+n,reviewed:true,updated})
      if(!d.cards.some(c=>c.id===qid+'-card'))d.cards.push({id:qid+'-card',topicId:id,front:text,back:answer,
        source:bizkaiaBases,page:'Anexo V · B'+n,due:'',schedule:'',lastReview:'',updated})
    }
  }
  d.seedVersion=3
  return d
}
