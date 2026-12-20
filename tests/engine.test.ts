import { describe, expect, it } from 'vitest'
import { emptyData, defaultConfig, type Question, type Attempt, type StudyCard, type Topic } from '../src/model'
import { scoreExam, examQuestions, recovered, mastery, priorityQuestions, reviewCard, Rating, isDue, parseCSV, csvCell, dailyPlan } from '../src/engine'

const question=(id:string):Question=>({id,topicId:'t',text:'Pregunta '+id,options:['A','B','C','D'],correct:1,
  explanation:'Explicación',reasons:[],difficulty:2,kind:'practice',source:'',page:'',reviewed:true,updated:''})
const topic:Topic={id:'t',callId:'',block:'Bloque',parentId:'',title:'Tema',notes:'',summary:'',concepts:'',source:'',reviewed:'',read:false,annotation:'',updated:''}
const attempt=(correct:boolean,at:string,confidence:Attempt['confidence']='sure'):Attempt=>({
  id:at,questionId:'q',topicId:'t',selected:correct?1:0,correct,confidence,ms:1000,at,mode:'practice'
})
describe('evaluación',()=>{
  it('aplica aciertos, penalización y valor en blanco',()=>{
    expect(scoreExam([1,0,null],[question('a'),question('b'),question('c')],{...defaultConfig(),correct:2,penalty:.5,blank:.1}))
      .toEqual({correct:1,wrong:1,blank:1,score:1.6})
  })
  it('selecciona sin repetir y exige suficientes reservas',()=>{
    const pool=Array.from({length:6},(_,i)=>question(String(i)))
    const result=examQuestions(pool,{...defaultConfig(),count:4,reserves:2,distribution:{t:3}})
    expect(new Set(result.map(q=>q.id)).size).toBe(6)
    expect(examQuestions(pool,{...defaultConfig(),count:6,reserves:1})).toEqual([])
    expect(examQuestions(pool,{...defaultConfig(),count:4,distribution:{missing:1}})).toEqual([])
  })
  it('requiere dos días de aciertos seguros después del último error',()=>{
    const a=[attempt(false,'2026-01-01T10:00:00Z'),attempt(true,'2026-01-02T10:00:00Z')]
    expect(recovered('q',a)).toBe(false)
    expect(recovered('q',[...a,attempt(true,'2026-01-03T10:00:00Z','guess')])).toBe(false)
    expect(recovered('q',[...a,attempt(true,'2026-01-03T10:00:00Z')])).toBe(true)
    expect(recovered('q',[...a,attempt(false,'2026-01-04T10:00:00Z')])).toBe(false)
  })
  it('no inventa dominio sin respuestas y prioriza fallos',()=>{
    const d=emptyData();d.topics=[topic];d.questions=[question('q'),question('new')]
    expect(mastery('t',d)).toBeNull()
    d.attempts=[attempt(false,new Date().toISOString())]
    expect(mastery('t',d)).not.toBeNull()
    expect(priorityQuestions(d)[0].id).toBe('q')
  })
})
describe('repaso e importación',()=>{
  it('programa un repaso FSRS y lo recupera desde JSON',()=>{
    const c:StudyCard={id:'c',topicId:'t',front:'Pregunta',back:'Respuesta',source:'',page:'',due:'',schedule:'',lastReview:'',updated:''}
    const at=new Date('2026-01-01T12:00:00Z')
    expect(isDue(c,at)).toBe(true)
    const next=reviewCard(c,Rating.Good,at)
    expect(next.schedule).toBeTruthy()
    expect(new Date(next.due).getTime()).toBeGreaterThan(at.getTime())
    expect(()=>reviewCard(next,Rating.Good,new Date(next.due))).not.toThrow()
  })
  it('lee comillas y saltos de línea en CSV',()=>{
    expect(parseCSV('a,b\r\n"uno, dos","línea\nsegunda"')).toEqual([['a','b'],['uno, dos','línea\nsegunda']])
    expect(csvCell('a"b')).toBe('"a""b"')
    expect(()=>parseCSV('"sin cerrar')).toThrow()
  })
  it('no crea tareas ficticias sin datos',()=>{
    expect(dailyPlan(emptyData())).toEqual([])
  })
  it('respeta días disponibles y tiempo semanal',()=>{
    const d=emptyData();d.topics=[topic];d.settings.days=[1];d.settings.hours=1
    expect(dailyPlan(d,'2026-01-05').reduce((n,t)=>n+t.minutes,0)).toBeLessThanOrEqual(60)
    expect(dailyPlan(d,'2026-01-06')).toEqual([])
  })
})
