import { describe, it, expect } from 'vitest'
import { emptyData, dataSchema } from '../src/model'
import { withSeed } from '../src/seed'

describe('Biblioteca inicial',()=>{
  it('genera datos válidos con referencias y preguntas relacionadas',()=>{
    const d=withSeed(emptyData())
    expect(dataSchema.safeParse(d).success).toBe(true)
    expect(d.seedVersion).toBe(2)
    expect(d.calls.length).toBe(6)
    expect(d.questions.length).toBeGreaterThan(50)
    for(const q of d.questions){
      expect(d.topics.some(t=>t.id===q.topicId)).toBe(true)
      expect(q.options.length).toBe(4)
      expect(new Set(q.options).size).toBe(4)
      expect(q.correct).toBeLessThan(q.options.length)
    }
  })
  it('no duplica ni sustituye las ediciones al volver a cargar',()=>{
    const d=withSeed(emptyData())
    d.topics[0].notes='Mi apunte'
    expect(withSeed(d)).toEqual(d)
  })
})
