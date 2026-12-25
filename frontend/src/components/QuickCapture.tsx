import { useEffect, useRef, useState } from 'react'
import { api } from '../api/client'
import type { Project, TaskPriority } from '../api/types'
import { emitDataChanged } from '../events'
import { useFocusTrap } from '../hooks/useFocusTrap'
import { useToast } from './Toaster'

interface Props {
  open: boolean
  onClose: () => void
  defaultProjectId?: number
}

const priorities: { value: TaskPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
]

export default function QuickCapture({ open, onClose, defaultProjectId }: Props) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [projectId, setProjectId] = useState<string>('')
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [dueDate, setDueDate] = useState('')
  const [projects, setProjects] = useState<Project[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const dialogRef = useRef<HTMLFormElement>(null)
  const titleRef = useRef<HTMLInputElement>(null)
  const { notify } = useToast()

  useFocusTrap(dialogRef, open, onClose)

  useEffect(() => {
    if (!open) return
    setTitle('')
    setDescription('')
    setPriority('medium')
    setDueDate('')
    setError(null)
    api.listProjects().then(p => {
      setProjects(p)
      setProjectId(defaultProjectId ? String(defaultProjectId) : p[0] ? String(p[0].id) : '')
    }).catch(() => setProjects([]))
    window.setTimeout(() => titleRef.current?.focus(), 0)
  }, [open, defaultProjectId])

  async function submit(e?: React.FormEvent) {
    e?.preventDefault()
    const trimmed = title.trim()
    if (!trimmed || !projectId || submitting) return
    setSubmitting(true)
    setError(null)
    try {
      await api.createTask({
        title: trimmed,
        description: description.trim() || null,
        status: 'todo',
        priority,
        due_date: dueDate || null,
        project_id: Number(projectId),
      })
      emitDataChanged()
      notify('Task captured')
      onClose()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to create task'
      setError(msg)
      notify(msg, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[14vh]" role="dialog" aria-modal="true" aria-label="Quick capture">
      <button aria-label="Close quick capture" className="fixed inset-0 bg-slate-900/45 backdrop-blur-[2px]" onClick={onClose} />
      <form ref={dialogRef} tabIndex={-1} onSubmit={submit} className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lift">
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5">
          <svg className="h-5 w-5 shrink-0 text-brand-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m-7-7h14" /></svg>
          <input
            ref={titleRef}
            aria-label="Task title"
            className="w-full bg-transparent text-base font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
            placeholder="What needs to be done?"
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
          <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">ESC</kbd>
        </div>
        <div className="space-y-3 px-4 py-3.5">
          <input
            aria-label="Task description"
            className="w-full bg-transparent text-xs text-slate-600 placeholder:text-slate-400 focus:outline-none"
            placeholder="Add a short note (optional)"
            value={description}
            onChange={e => setDescription(e.target.value)}
          />
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
            <select aria-label="Project" className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none" value={projectId} onChange={e => setProjectId(e.target.value)}>
              {projects.length === 0 && <option value="">No projects</option>}
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5" role="group" aria-label="Priority">
              {priorities.map(p => (
                <button key={p.value} type="button" onClick={() => setPriority(p.value)} className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${priority === p.value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>{p.label}</button>
              ))}
            </div>
            <input aria-label="Due date" type="date" className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none" value={dueDate} onChange={e => setDueDate(e.target.value)} />
          </div>
          {error && <div className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</div>}
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-4 py-2.5">
          <span className="text-[11px] text-slate-500"><kbd className="font-mono">↵</kbd> capture task</span>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="tf-btn-ghost text-xs py-1.5">Cancel</button>
            <button type="submit" disabled={!title.trim() || !projectId || submitting} className="tf-btn-primary text-xs py-1.5">{submitting ? 'Saving...' : 'Capture'}</button>
          </div>
        </div>
      </form>
    </div>
  )
}
