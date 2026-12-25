import { useState } from 'react'
import { api } from '../api/client'
import type { Project } from '../api/types'
import { useToast } from './Toaster'

interface Props {
  projects: Project[]
  defaultProjectId?: number
  onCreated?: () => void
  placeholder?: string
}

export default function QuickAddBar({ projects, defaultProjectId, onCreated, placeholder = 'Add a task and press Enter...' }: Props) {
  const [title, setTitle] = useState('')
  const [projectId, setProjectId] = useState<number>(defaultProjectId ?? projects[0]?.id ?? 0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { notify } = useToast()

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = title.trim()
    const pid = projectId || projects[0]?.id
    if (!trimmed || !pid) return
    setSaving(true)
    setError(null)
    try {
      await api.createTask({ title: trimmed, project_id: pid, status: 'todo', priority: 'medium' })
      setTitle('')
      onCreated?.()
      notify('Task added')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to create task'
      setError(msg)
      notify(msg, 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-3 py-2 shadow-card focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-100 transition-all">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" /></svg>
      </span>
      <input aria-label="Quick add task" className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none" placeholder={placeholder} value={title} onChange={e => setTitle(e.target.value)} maxLength={200} />
      {projects.length > 0 && (
        <select aria-label="Project for new task" className="hidden sm:block max-w-[160px] rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600 focus:outline-none" value={projectId || projects[0]?.id} onChange={e => setProjectId(Number(e.target.value))}>
          {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      )}
      <button type="submit" disabled={saving || !title.trim() || !projectId} className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-700 disabled:opacity-40 transition-colors">{saving ? 'Adding...' : 'Add'}</button>
      {error && <span className="text-xs text-rose-600">{error}</span>}
    </form>
  )
}
