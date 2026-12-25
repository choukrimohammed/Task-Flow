import { useEffect, useState } from 'react'
import type { Project, Task, TaskPayload, TaskPriority, TaskStatus } from '../api/types'

interface Props {
  projects: Project[]
  initial?: Task
  defaultProjectId?: number
  onSubmit: (payload: TaskPayload) => Promise<void> | void
  onCancel?: () => void
}

export default function TaskForm({ projects, initial, defaultProjectId, onSubmit, onCancel }: Props) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [status, setStatus] = useState<TaskStatus>(initial?.status ?? 'todo')
  const [priority, setPriority] = useState<TaskPriority>(initial?.priority ?? 'medium')
  const [dueDate, setDueDate] = useState(initial?.due_date ?? '')
  const [projectId, setProjectId] = useState<number>(initial?.project_id ?? defaultProjectId ?? projects[0]?.id ?? 0)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!projectId && projects.length > 0) setProjectId(projects[0].id)
  }, [projects, projectId])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !projectId) return
    setSaving(true)
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim() || null,
        status,
        priority,
        due_date: dueDate || null,
        project_id: projectId,
      })
      if (!initial) {
        setTitle('')
        setDescription('')
        setStatus('todo')
        setPriority('medium')
        setDueDate('')
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <label htmlFor="task-title" className="block text-sm font-medium text-slate-700 mb-1">Title</label>
          <input id="task-title" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" value={title} onChange={e => setTitle(e.target.value)} placeholder="Task title" required maxLength={200} />
        </div>
        <div>
          <label htmlFor="task-project" className="block text-sm font-medium text-slate-700 mb-1">Project</label>
          <select id="task-project" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" value={projectId} onChange={e => setProjectId(Number(e.target.value))} required>
            <option value={0} disabled>Select a project</option>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="task-due-date" className="block text-sm font-medium text-slate-700 mb-1">Due date</label>
          <input id="task-due-date" type="date" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" value={dueDate} onChange={e => setDueDate(e.target.value)} />
        </div>
        <div>
          <label htmlFor="task-status" className="block text-sm font-medium text-slate-700 mb-1">Status</label>
          <select id="task-status" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" value={status} onChange={e => setStatus(e.target.value as TaskStatus)}>
            <option value="todo">To do</option>
            <option value="in_progress">In progress</option>
            <option value="done">Done</option>
          </select>
        </div>
        <div>
          <label htmlFor="task-priority" className="block text-sm font-medium text-slate-700 mb-1">Priority</label>
          <select id="task-priority" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" value={priority} onChange={e => setPriority(e.target.value as TaskPriority)}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="task-description" className="block text-sm font-medium text-slate-700 mb-1">Description</label>
          <textarea id="task-description" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" value={description} onChange={e => setDescription(e.target.value)} rows={3} placeholder="Optional description" />
        </div>
      </div>
      <div className="flex gap-2">
        <button type="submit" disabled={saving || !projectId} className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 disabled:opacity-50">
          {saving ? 'Saving...' : initial ? 'Update task' : 'Add task'}
        </button>
        {onCancel && <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg border border-slate-300 text-sm hover:bg-slate-100">Cancel</button>}
      </div>
    </form>
  )
}
