import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { emptyData, dataSchema } from '../src/model'
import { withSeed } from '../src/seed'
import { addStudyChapters } from '../src/study-seed'
import { lessonForTopic, normIdsForTopic } from '../src/study-library'

describe('Lectura del temario', () => {
  it('ofrece capítulos y autoevaluación para cada tema inicial', () => {
    const data = withSeed(emptyData())
    for (const topic of data.topics) {
      const lesson = lessonForTopic(topic.id, topic.title)
      expect(lesson, topic.title).toBeDefined()
      expect(lesson!.sections.length, topic.title).toBeGreaterThanOrEqual(3)
      expect(new Set(lesson!.check.slice(1)).size, topic.title).toBe(4)
      for (const n of normIdsForTopic(topic.id, topic.title)) {
        const docs = JSON.parse(readFileSync(`public/study-laws/b${n}.json`, 'utf8'))
        expect(docs.length, topic.title).toBeGreaterThan(0)
        for (const doc of docs) {
          expect(doc.source).toMatch(/^https:\/\//)
          expect(doc.blocks.length, topic.title).toBeGreaterThan(0)
        }
      }
    }
  })

  it('amplía la versión anterior sin borrar notas ni progreso', () => {
    const old = withSeed(emptyData())
    old.seedVersion = 2
    old.topics = old.topics.filter(t => t.id !== 'bizkaia-2025-topic-1' && t.id !== 'bizkaia-2025-topic-3')
    old.topics[0].notes = 'Notas personales'
    old.topics[0].read = true
    old.attempts.push({ id: 'attempt-test', questionId: old.questions[0].id, topicId: old.topics[0].id,
      selected: 0, correct: true, confidence: 'sure', ms: 500, at: '2026-12-11T12:00:00Z', mode: 'practice' })
    const migrated = addStudyChapters(old)
    expect(migrated.topics.some(t => t.id === 'bizkaia-2025-topic-1')).toBe(true)
    expect(migrated.topics.some(t => t.id === 'bizkaia-2025-topic-3')).toBe(false)
    expect(migrated.topics[0].notes).toBe('Notas personales')
    expect(migrated.topics[0].read).toBe(true)
    expect(migrated.attempts).toEqual(old.attempts)
    expect(dataSchema.safeParse(migrated).success).toBe(true)
    expect(addStudyChapters(migrated)).toEqual(migrated)
  })
})
