import { useEffect, useRef, useState } from 'react'
import { api } from '../api/client'
import type { Project, Task, TaskPayload, TaskPriority, TaskStatus } from '../api/types'
import { DATA_CHANGED_EVENT, emitDataChanged, OPEN_TASK_EVENT } from '../events'
import { useFocusTrap } from '../hooks/useFocusTrap'
import { formatDate, isOverdue } from '../utils/format'
import { useConfirm } from './ConfirmDialog'
import { useToast } from './Toaster'

interface Props {
  onChanged?: () => void
}

const statuses: { value: TaskStatus; label: string; dot: string }[] = [
  { value: 'todo', label: 'To do', dot: 'bg-slate-400' },
  { value: 'in_progress', label: 'In progress', dot: 'bg-brand-500' },
  { value: 'done', label: 'Done', dot: 'bg-emerald-500' },
]
const priorities: TaskPriority[] = ['low', 'medium', 'high']

export default function TaskDetailDrawer({ onChanged }: Props) {
  const [taskId, setTaskId] = useState<number | null>(null)
  const [task, setTask] = useState<Task | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState<string | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const { notify } = useToast()
  const { confirm } = useConfirm()

  useFocusTrap(panelRef, taskId !== null, () => setTaskId(null))

  useEffect(() => {
    function onOpen(e: Event) {
      const id = (e as CustomEvent<number>).detail
      if (typeof id === 'number') { setTaskId(id); setError(null) }
    }
    window.addEventListener(OPEN_TASK_EVENT, onOpen)
    return () => window.removeEventListener(OPEN_TASK_EVENT, onOpen)
  }, [])

  useEffect(() => {
    if (taskId === null) { setTask(null); return }
    let cancelled = false
    Promise.all([api.getTask(taskId), api.listProjects().catch(() => [])])
      .then(([t, p]) => {
        if (cancelled) return
        setTask(t)
        setProjects(p)
        setTitle(t.title)
        setDescription(t.description ?? '')
      })
      .catch(e => { if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load task') })
    return () => { cancelled = true }
  }, [taskId])

  useEffect(() => {
    if (taskId === null) return
    function onDataChanged() {
      api.getTask(taskId!).then(t => {
        setTask(t)
        setTitle(t.title)
        setDescription(t.description ?? '')
      }).catch(() => {})
    }
    window.addEventListener(DATA_CHANGED_EVENT, onDataChanged)
    return () => window.removeEventListener(DATA_CHANGED_EVENT, onDataChanged)
  }, [taskId])

  async function patch(changes: Partial<TaskPayload>, message?: string) {
    if (!task) return
    setError(null)
    try {
      const updated = await api.updateTask(task.id, changes)
      setTask(updated)
      setTitle(updated.title)
      setDescription(updated.description ?? '')
      emitDataChanged()
      onChanged?.()
      if (message) notify(message, 'info')
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to update task'
      setError(msg)
      notify(msg, 'error')
    }
  }

  async function remove() {
    if (!task) return
    if (!await confirm(`Delete "${task.title}"? This cannot be undone.`)) return
    try {
      await api.deleteTask(task.id)
      emitDataChanged()
      onChanged?.()
      notify('Task deleted', 'info')
      setTaskId(null)
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to delete task'
      setError(msg)
      notify(msg, 'error')
    }
  }

  if (taskId === null) return null

  const overdue = task ? isOverdue(task.due_date, task.status) : false
  const projectName = task ? projects.find(p => p.id === task.project_id)?.name ?? `Project #${task.project_id}` : ''

  return (
    <div className="fixed inset-0 z-[65] flex justify-end" role="dialog" aria-modal="true" aria-label="Task details">
      <button aria-label="Close task details" className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]" onClick={() => setTaskId(null)} />
      <div ref={panelRef} tabIndex={-1} className="relative flex h-full w-full max-w-[440px] flex-col border-l border-slate-200 bg-white shadow-lift transition-transform ease-snappy dark:border-slate-700 dark:bg-[rgb(var(--tf-panel))]">
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-slate-100 px-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
            <span className="h-2 w-2 rounded-full bg-brand-500" />
            Task details
          </div>
          <button onClick={() => setTaskId(null)} aria-label="Close" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"><svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6 6 18" /></svg></button>
        </div>

        {!task ? (
          <div className="flex flex-1 items-center justify-center px-6 text-sm text-slate-500">{error ?? 'Loading task...'}</div>
        ) : (
          <div className="flex-1 space-y-6 overflow-y-auto scrollbar-thin px-5 py-5">
            {error && <div className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</div>}

            <div>
              <label className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400">Title</label>
              <input
                aria-label="Task title"
                className="mt-2 w-full rounded-lg border border-transparent bg-transparent px-1 py-1 text-lg font-semibold text-slate-900 hover:border-slate-200 focus:border-brand-500 focus:bg-white focus:outline-none dark:text-slate-100 dark:focus:bg-slate-900"
                value={title}
                onChange={e => setTitle(e.target.value)}
                onBlur={() => { if (title.trim() && title.trim() !== task.title) patch({ title: title.trim() }) }}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); (e.target as HTMLInputElement).blur() } }}
              />
              <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                <span>#{task.id}</span><span>·</span>
                <span>Created {formatDate(task.created_at)}</span>
                {overdue && <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-600">Overdue</span>}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400">Status</label>
              <div className="mt-2 flex rounded-lg border border-slate-200 bg-slate-50 p-0.5" role="group" aria-label="Status">
                {statuses.map(s => (
                  <button key={s.value} onClick={() => { if (task.status !== s.value) patch({ status: s.value }, 'Status updated') }} className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${task.status === s.value ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100' : 'text-slate-500 hover:text-slate-700'}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />{s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400" htmlFor="detail-priority">Priority</label>
                <select id="detail-priority" className="tf-input mt-2 capitalize" value={task.priority} onChange={e => patch({ priority: e.target.value as TaskPriority }, 'Priority updated')}>
                  {priorities.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400" htmlFor="detail-due">Due date</label>
                <input id="detail-due" type="date" className="tf-input mt-2" value={task.due_date ?? ''} onChange={e => patch({ due_date: e.target.value || null }, 'Due date updated')} />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400" htmlFor="detail-project">Project</label>
              <select id="detail-project" className="tf-input mt-2" value={task.project_id} onChange={e => patch({ project_id: Number(e.target.value) }, 'Project updated')}>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                {projects.length === 0 && <option value={task.project_id}>{projectName}</option>}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400" htmlFor="detail-description">Description</label>
              <textarea
                id="detail-description"
                rows={5}
                className="tf-input mt-2 resize-none leading-relaxed"
                placeholder="Add context, acceptance criteria, or links..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                onBlur={() => { if ((description.trim() || null) !== (task.description ?? null)) patch({ description: description.trim() || null }, 'Description saved') }}
              />
              <p className="mt-1 text-[11px] text-slate-400">Saves automatically when you click away.</p>
            </div>
          </div>
        )}

        {task && (
          <div className="flex shrink-0 items-center justify-between border-t border-slate-100 px-5 py-3">
            <span className="text-[11px] text-slate-400">Updated {formatDate(task.updated_at)}</span>
            <button onClick={remove} className="rounded-lg px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors">Delete task</button>
          </div>
        )}
      </div>
    </div>
  )
}
