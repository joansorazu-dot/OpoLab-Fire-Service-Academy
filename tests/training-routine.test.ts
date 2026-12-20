import { describe, expect, it } from 'vitest'
import { dataSchema, emptyData, type AppData, type Question, type Topic } from '../src/model'
import { finishTrainingPrompt, pickTrainingPrompt, setTrainingPrompt, trainingPromptScope } from '../src/training-routine'

const topic=(id:string,callId:string):Topic=>({id,callId,block:'',parentId:'',title:id,notes:'',summary:'',concepts:'',
  source:'',reviewed:'',read:false,annotation:'',updated:''})
const question=(id:string,topicId:string):Question=>({id,topicId,text:id,options:['A','B','C','D'],correct:1,
  explanation:'Explicación',reasons:[],difficulty:2,kind:'practice',source:'',page:'',reviewed:true,updated:''})
function data():AppData {
  const d=emptyData()
  d.topics=[topic('t1','c1'),topic('t2','c2')]
  d.questions=[question('a','t1'),question('b','t1'),question('c','t2')]
  return d
}

describe('pregunta recurrente de entrenamiento',()=>{
  it('mantiene la misma pregunta sin responder o tras fallarla',()=>{
    const d=data(),scope=trainingPromptScope(d)
    const q=pickTrainingPrompt(d,()=>0)!
    setTrainingPrompt(d,scope,q.id)
    expect(pickTrainingPrompt(d,()=>.99)?.id).toBe(q.id)
    finishTrainingPrompt(d,scope,q.id,false)
    expect(pickTrainingPrompt(d,()=>.99)?.id).toBe(q.id)
    const restored=dataSchema.parse(JSON.parse(JSON.stringify(d)))
    expect(pickTrainingPrompt(restored,()=>.99)?.id).toBe(q.id)
  })
  it('cambia tras acertar y evita repeticiones recientes cuando hay alternativas',()=>{
    const d=data(),scope=trainingPromptScope(d)
    const q=pickTrainingPrompt(d,()=>0)!
    finishTrainingPrompt(d,scope,q.id,true)
    expect(d.settings.trainingPrompts[scope].pendingId).toBe('')
    expect(pickTrainingPrompt(d,()=>0)?.id).not.toBe(q.id)
  })
  it('respeta la convocatoria activa y conserva las pendientes de otras convocatorias',()=>{
    const d=data(),all=trainingPromptScope(d)
    setTrainingPrompt(d,all,'a')
    d.settings.activeCall='c2'
    expect(pickTrainingPrompt(d,()=>0)?.id).toBe('c')
    setTrainingPrompt(d,trainingPromptScope(d),'c')
    d.settings.activeCall=''
    expect(pickTrainingPrompt(d,()=>.99)?.id).toBe('a')
    d.settings.activeCall='missing'
    expect(pickTrainingPrompt(d,()=>0)?.id).toBe('a')
    d.questions=[]
    expect(pickTrainingPrompt(d)).toBeUndefined()
  })
  it('prioriza fallos y descarta preguntas de IA pendientes de revisión',()=>{
    const d=data()
    d.questions[2].kind='ai';d.questions[2].reviewed=false
    d.attempts=[{id:'x',questionId:'a',topicId:'t1',selected:0,correct:false,confidence:'unsure',
      ms:1,at:'2026-01-01T10:00:00Z',mode:'practice'}]
    expect(pickTrainingPrompt(d,()=>.6)?.id).toBe('a')
    expect(pickTrainingPrompt(d,()=>.99)?.id).toBe('b')
  })
  it('admite copias antiguas y limita el historial reciente',()=>{
    const d=data(),{trainingPrompts:_,...old}=d.settings
    expect(dataSchema.parse({...d,settings:old}).settings.trainingPrompts).toEqual({})
    for(let i=0;i<20;i++)finishTrainingPrompt(d,'all',String(i),true)
    expect(d.settings.trainingPrompts.all.recentCorrectIds).toHaveLength(12)
  })
})
