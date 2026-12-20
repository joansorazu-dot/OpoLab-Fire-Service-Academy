import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { X, Plus, BookOpen, ArrowRight } from 'lucide-react'
import type { AppData } from './model'

export type View = 'home'|'syllabus'|'study'|'training'|'exams'|'review'|'errors'|'stats'|'plan'|'calls'|'settings'
export type ModalState = { type: 'topic'|'question'|'card'|'call'|'task'|'note'|'timer'|'bank'|'topicimport'; id?: string; topicId?: string }
export type Launch = { mode: 'free'|'adaptive'|'quick'|'weak'|'exam'; topicId?: string }
export type Api = {
  data: AppData
  update: (fn: (draft: AppData) => void) => void
  replace: (data: AppData) => void
  go: (view: View) => void
  open: (modal: ModalState) => void
  notify: (message: string) => void
  launch: (config: Launch) => void
  study: (topicId: string) => void
}
export const AppContext = createContext<Api>(null!)
export const useApp = () => useContext(AppContext)
export function Dialog({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [close])
  return <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget) close() }}>
    <section className="dialog" role="dialog" aria-modal="true" aria-label={title}>
      <header className="dialog-head"><h2>{title}</h2><button className="icon-btn" onClick={close} aria-label="Cerrar"><X size={20}/></button></header>
      {children}
    </section>
  </div>
}
export function Heading({ eyebrow, title, description, children }: { eyebrow?: string; title: string; description?: string; children?: ReactNode }) {
  return <div className="page-heading"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{description && <p>{description}</p>}</div><div className="actions">{children}</div></div>
}
export function Empty({ title, text, action, onAction }: { title: string; text: string; action?: string; onAction?: () => void }) {
  return <div className="empty"><div className="empty-icon"><BookOpen size={22}/></div><h3>{title}</h3><p>{text}</p>{action && <button className="primary" onClick={onAction}><Plus size={16}/>{action}</button>}</div>
}
export function AddButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return <button className="primary" onClick={onClick}><Plus size={16}/>{children}</button>
}
export function ActionButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return <button className="secondary" onClick={onClick}>{children}<ArrowRight size={16}/></button>
}
export const formatDate = (s: string) => s ? new Date(s.length===10 ? s+'T12:00:00' : s).toLocaleDateString('es-ES', {day:'numeric', month:'short', year:'numeric'}) : 'Sin fecha'
export const percent = (n: number | null) => n===null ? '—' : Math.round(n)+' %'
