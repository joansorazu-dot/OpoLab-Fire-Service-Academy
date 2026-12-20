import { z } from 'zod'

const id = z.string().min(1)
const str = z.string()
const date = z.string()
const configSchema = z.object({
  count: z.number().int().min(1).max(500), minutes: z.number().min(1).max(1440),
  correct: z.number().min(0), penalty: z.number().min(0), blank: z.number(),
  pass: z.number(), reserves: z.number().int().min(0).max(50),
  distribution: z.record(z.number().min(0)).default({})
})
export type ExamConfig = z.infer<typeof configSchema>
const topicSchema = z.object({
  id, callId: str, block: str, parentId: str, title: str.min(1), notes: str,
  summary: str, concepts: str, source: str, reviewed: str, read: z.boolean(),
  annotation: str, updated: date
})
export type Topic = z.infer<typeof topicSchema>
const questionSchema = z.object({
  id, topicId: str, text: str.min(1), options: z.array(str).min(2).max(8),
  correct: z.number().int().min(0), explanation: str, reasons: z.array(str),
  difficulty: z.number().int().min(1).max(3), kind: z.enum(['official','practice','ai']),
  source: str, page: str, reviewed: z.boolean(), updated: date
}).refine(q => q.correct < q.options.length && q.options.every(o => o.trim().length > 0), 'Respuesta u opciones inválidas')
export type Question = z.infer<typeof questionSchema>
const cardSchema = z.object({
  id, topicId: str, front: str.min(1), back: str.min(1), source: str, page: str,
  due: str, schedule: str, lastReview: str, updated: date
})
export type StudyCard = z.infer<typeof cardSchema>
const attemptSchema = z.object({
  id, questionId: str, topicId: str, selected: z.number().int().nullable(),
  correct: z.boolean().nullable(), confidence: z.enum(['sure','unsure','guess']),
  ms: z.number().min(0), at: date, mode: z.enum(['practice','exam'])
})
export type Attempt = z.infer<typeof attemptSchema>
const callSchema = z.object({
  id, name: str.min(1), authority: str, places: str, status: str, published: str,
  deadline: str, examDate: str, requirements: str, licences: str, bases: str,
  syllabus: str, evaluation: str, source: str, updated: str, checklist: z.array(z.object({id, text:str, done:z.boolean()})),
  config: configSchema
})
export type Call = z.infer<typeof callSchema>
const errorSchema = z.object({ questionId: str, cause: str, note: str, reported: z.boolean() })
export type ErrorNote = z.infer<typeof errorSchema>
const sessionSchema = z.object({ id, at: date, minutes: z.number().min(0), kind: str, topicId: str })
export type StudySession = z.infer<typeof sessionSchema>
const examSchema = z.object({
  id, at: date, callId: str, config: configSchema, questionIds: z.array(str),
  answers: z.array(z.number().int().nullable()), confidence: z.array(z.enum(['sure','unsure','guess'])),
  marked: z.array(z.boolean()), elapsed: z.number().min(0), score: z.number(),
  correct: z.number(), wrong: z.number(), blank: z.number(), reserveIds: z.array(str)
})
export type ExamRecord = z.infer<typeof examSchema>
const taskSchema = z.object({
  id, date: str, title: str, kind: z.enum(['study','review','test','exam','errors']),
  topicId: str, minutes: z.number().min(1), done: z.boolean(), auto: z.boolean()
})
export type PlanTask = z.infer<typeof taskSchema>
const documentSchema = z.object({ id, topicId: str, name: str, type: str, dataUrl: str, text: str, added: date })
export type StoredDocument = z.infer<typeof documentSchema>
export const dataSchema = z.object({
  version: z.literal(1), seedVersion: z.number().int().default(0), topics: z.array(topicSchema), questions: z.array(questionSchema),
  cards: z.array(cardSchema), attempts: z.array(attemptSchema), calls: z.array(callSchema),
  errors: z.array(errorSchema), sessions: z.array(sessionSchema), exams: z.array(examSchema),
  tasks: z.array(taskSchema), documents: z.array(documentSchema),
  settings: z.object({ activeCall: str, examDate: str, hours: z.number().min(0).max(168),
    days: z.array(z.number().int().min(0).max(6)), sessionMinutes: z.number().min(5).max(240),
    readingPositions: z.record(z.number().int().min(1)).default({}),
    trainingPrompts: z.record(z.object({ pendingId: str, recentCorrectIds: z.array(str).max(12) })).default({}) })
})
export type AppData = z.infer<typeof dataSchema>
export const defaultConfig = (): ExamConfig => ({
  count: 20, minutes: 30, correct: 1, penalty: 0, blank: 0, pass: 0, reserves: 0, distribution: {}
})
export const emptyData = (): AppData => ({
  version: 1, seedVersion: 0, topics: [], questions: [], cards: [], attempts: [], calls: [], errors: [],
  sessions: [], exams: [], tasks: [], documents: [],
  settings: { activeCall: '', examDate: '', hours: 10, days: [1,2,3,4,5,6], sessionMinutes: 25, readingPositions: {}, trainingPrompts: {} }
})
export const uid = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2)
export const nowISO = () => new Date().toISOString()
export const localDay = (d = new Date()) => [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-')
export const addDays = (date: string, n: number) => {
  const d = new Date(date + 'T12:00:00'); d.setDate(d.getDate()+n); return localDay(d)
}
export const visibleTopics = (d: AppData) => d.topics.filter(t => !d.settings.activeCall || t.callId === d.settings.activeCall)
export const visibleQuestions = (d: AppData) => {
  const ids = new Set(visibleTopics(d).map(t => t.id)); return d.questions.filter(q => ids.has(q.topicId))
}
export const visibleCards = (d: AppData) => {
  const ids = new Set(visibleTopics(d).map(t => t.id)); return d.cards.filter(c => ids.has(c.topicId))
}
