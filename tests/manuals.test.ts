import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { manualsForTopic } from '../src/study-manuals'
import { dataSchema, emptyData } from '../src/model'

describe('Manuales de estudio',()=>{
  it('asocia los temas técnicos con sus fuentes y ediciones',()=>{
    for(let n=25;n<=37;n++){
      const manuals=manualsForTopic('bizkaia-2025-topic-'+n,'')
      expect(manuals.length,'B'+n).toBe(1)
      expect(manuals[0].source).toMatch(/^https:\/\//)
      expect(manuals[0].edition.length).toBeGreaterThan(0)
    }
    expect(manualsForTopic('bizkaia-2025-topic-25','')[0].scope).toContain('SG1')
    expect(manualsForTopic('bizkaia-2025-topic-26','')[0].scope).toContain('TG1')
    expect(manualsForTopic('bizkaia-2025-topic-37','')[0].url).toBeUndefined()
    expect(manualsForTopic('personal','')).toEqual([])
  })
  it('incluye el extracto legal ADR en PDF',()=>{
    const pdf=readFileSync('public/study-manuals/adr-2025-5-2-a-5-4.pdf')
    expect(pdf.subarray(0,5).toString()).toBe('%PDF-')
    expect(pdf.length).toBeGreaterThan(10000)
  })
  it('mantiene compatibles los datos anteriores y conserva las páginas guardadas',()=>{
    const old=emptyData()
    const {readingPositions:_,...oldSettings}=old.settings
    const parsed=dataSchema.parse({...old,settings:oldSettings})
    expect(parsed.settings.readingPositions).toEqual({})
    parsed.settings.readingPositions['manual-4-1']=17
    expect(dataSchema.parse(parsed).settings.readingPositions['manual-4-1']).toBe(17)
  })
})
