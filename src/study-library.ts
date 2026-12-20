import type { Lesson } from './study-types'
import { lawLessons } from './study-law'
import { technicalLessons } from './study-technical'
import { regionalLessons } from './study-regional'
import { studySupplement } from './study-supplement'

export const bizTitles: Record<number,string> = {
  1:'Constitución Española',2:'Estatuto de Autonomía del País Vasco',3:'Instituciones comunes y forales',
  4:'Instituciones de Bizkaia',5:'Concierto Económico',6:'Hacienda Foral',7:'Régimen local',
  8:'Actos administrativos',9:'Procedimiento administrativo',10:'Empleo público vasco',
  11:'Normalización del euskera',12:'Igualdad y violencia machista',13:'Igualdad de las personas LGTBI',
  14:'Transparencia de Bizkaia',15:'Seguridad de la información foral',16:'Gestión de emergencias en Euskadi',
  17:'Servicios de prevención y salvamento',18:'Plan LABI',19:'Plan Foral de Emergencias',
  20:'Autoprotección en Euskadi',21:'Prevención de riesgos laborales',
  22:'Instalaciones de protección contra incendios',23:'CTE y seguridad contra incendios',
  24:'Seguridad industrial contra incendios',25:'Tácticas operativas I',26:'Tácticas operativas II',
  27:'Teoría de la combustión',28:'Construcción y estabilidad',29:'Redes de electricidad y gas',
  30:'ADR y mercancías peligrosas',31:'Guía de accidentes con cisternas',32:'Urgencias sanitarias',
  33:'Protección respiratoria',34:'Presión, caudal y pérdidas',35:'Agentes y mecanismos de extinción',
  36:'Accidentes de tráfico y rescate',37:'Guía operativa de incendios',
  38:'Cartografía y coordenadas',39:'Relieve e hidrología de Bizkaia',
  40:'Comarcas y municipios de Bizkaia',41:'Red viaria de Bizkaia'
}

const combined = (...lessons: Lesson[]): Lesson => ({
  lead: lessons.map(l=>l.lead).join(' '),
  sections: lessons.flatMap(l=>l.sections),
  check: lessons[0].check
})

function numberedLesson(n:number):Lesson|undefined {
  const lesson=lawLessons[n]??technicalLessons[n]
  return lesson?{...lesson,sections:[...lesson.sections,...(studySupplement[n]??[])]}:undefined
}

const byTitle:Record<string,number[]> = {
  'Gestión de emergencias en Euskadi':[16],
  'Servicios de prevención y salvamento':[17],
  'Plan LABI':[18],
  'Tácticas del sistema vasco':[25,26],
  'Autoprotección en Euskadi':[20],
  'Instalaciones de protección contra incendios':[22],
  'CTE y seguridad contra incendios':[23],
  'Seguridad industrial contra incendios':[24],
  'Constitución y autonomía vasca':[1,2],
  'Prevención de riesgos e igualdad':[21,12],
  'Teoría de la combustión':[27],
  'Agentes y mecanismos de extinción':[35],
  'Presión, caudal y pérdidas':[34],
  'Protección respiratoria y EPI':[33],
  'Urgencias sanitarias y valoración':[32],
  'Accidentes de tráfico y ferrocarril':[36],
  'Construcción y estabilidad':[28],
  'Riesgo eléctrico y redes':[29],
  'Mercancías peligrosas y NRBQ':[30,31],
  'Instituciones y legislación de Navarra':[101]
}
const bundledNorms=new Set([1,2,3,5,7,8,9,10,11,12,13,15,16,17,18,20,21,22,23,24,101])
export function normIdsForTopic(id:string,title:string):number[] {
  const match=/^bizkaia-2025-topic-(\d+)$/.exec(id)
  const numbers=match?[Number(match[1])]:id.startsWith('seed-')?(byTitle[title]??[]):[]
  return numbers.filter(n=>bundledNorms.has(n))
}

export function lessonForTopic(id:string, title:string):Lesson|undefined {
  const match=/^bizkaia-2025-topic-(\d+)$/.exec(id)
  if(match)return numberedLesson(Number(match[1]))
  if(!id.startsWith('seed-'))return undefined
  if(regionalLessons[title])return regionalLessons[title]
  const numbers=byTitle[title]
  if(!numbers)return undefined
  const lessons=numbers.map(n=>n===101?undefined:numberedLesson(n)).filter((l):l is Lesson=>!!l)
  return lessons.length===1?lessons[0]:lessons.length?combined(...lessons):undefined
}

