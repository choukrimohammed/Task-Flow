import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api/client'
import type { Project, Task, TaskPayload, TaskStatus } from '../api/types'
import QuickAddBar from '../components/QuickAddBar'
import TaskFilters from '../components/TaskFilters'
import TaskForm from '../components/TaskForm'
import TaskList from '../components/TaskList'
import { useToast } from '../components/Toaster'
import { useConfirm } from '../components/ConfirmDialog'
import Skeleton from '../components/Skeleton'
import { DATA_CHANGED_EVENT } from '../events'
import { useProjects } from '../hooks/useProjects'
import { useTasks } from '../hooks/useTasks'
import { formatDate, isOverdue } from '../utils/format'

export default function ProjectDetailPage() {
  const { id } = useParams()
  const projectId = Number(id)
  const { projects } = useProjects()
  const [project, setProject] = useState<Project | null>(null)
  const [filters, setFilters] = useState({ q: '', status: '', priority: '' })
  const [editing, setEditing] = useState<Task | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const { notify } = useToast()
  const { confirm } = useConfirm()
  const { tasks, loading, error, createTask, updateTask, deleteTask, refresh } = useTasks({ ...filters, project_id: projectId })

  useEffect(() => {
    if (!projectId) return
    const load = () => api.getProject(projectId).then(p => setProject(p)).catch(() => setProject(null))
    load()
    window.addEventListener(DATA_CHANGED_EVENT, load)
    return () => window.removeEventListener(DATA_CHANGED_EVENT, load)
  }, [projectId])

  async function handleCreate(payload: TaskPayload) {
    setActionError(null)
    try { await createTask({ ...payload, project_id: projectId }); notify('Task created') } catch (e) { const msg = e instanceof Error ? e.message : 'Failed to create task'; setActionError(msg); notify(msg, 'error') }
  }
  async function handleUpdate(payload: TaskPayload) {
    if (!editing) return
    setActionError(null)
    try { await updateTask(editing.id, payload); setEditing(null); notify('Task updated') } catch (e) { const msg = e instanceof Error ? e.message : 'Failed to update task'; setActionError(msg); notify(msg, 'error') }
  }
  async function handleDelete(taskId: number) {
    if (!await confirm('Delete this task? This cannot be undone.')) return
    setActionError(null)
    try { await deleteTask(taskId); notify('Task deleted', 'info') } catch (e) { const msg = e instanceof Error ? e.message : 'Failed to delete task'; setActionError(msg); notify(msg, 'error') }
  }
  async function handleStatusChange(task: Task, status: TaskStatus) {
    setActionError(null)
    try {
      await updateTask(task.id, { status })
      if (editing?.id === task.id) setEditing({ ...task, status })
      notify('Status updated', 'info')
    } catch (e) { const msg = e instanceof Error ? e.message : 'Failed to update task'; setActionError(msg); notify(msg, 'error') }
  }

  const projectName = project?.name || projects.find(p => p.id === projectId)?.name || `Project #${projectId}`
  const done = tasks.filter(t => t.status === 'done').length
  const overdue = tasks.filter(t => isOverdue(t.due_date, t.status)).length
  const pct = tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4 flex-col sm:flex-row">
        <div>
          <Link to="/projects" className="text-xs font-medium text-brand-600 hover:text-brand-700">&larr; Back to projects</Link>
          <h2 className="text-2xl font-semibold text-slate-900 mt-1">{projectName}</h2>
          {project?.description && <p className="text-slate-500 text-sm">{project.description}</p>}
        </div>
        <button onClick={() => void refresh()} className="tf-btn-ghost text-xs py-1.5">Refresh</button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="tf-panel p-4"><div className="text-[11px] font-medium text-slate-500">Total tasks</div><div className="text-2xl font-semibold tabular-nums text-slate-900 mt-1">{tasks.length}</div></div>
        <div className="tf-panel p-4"><div className="text-[11px] font-medium text-slate-500">Done</div><div className="text-2xl font-semibold tabular-nums text-emerald-600 mt-1">{done}</div></div>
        <div className="tf-panel p-4"><div className="text-[11px] font-medium text-slate-500">Overdue</div><div className="text-2xl font-semibold tabular-nums text-rose-600 mt-1">{overdue}</div></div>
        <div className="tf-panel p-4"><div className="text-[11px] font-medium text-slate-500">Completion</div><div className="text-2xl font-semibold tabular-nums text-brand-600 mt-1">{pct}%</div><div className="mt-2 h-1 w-full rounded-full bg-slate-100 overflow-hidden"><div className="h-full rounded-full bg-brand-600" style={{ width: `${pct}%` }} /></div></div>
      </div>

      {(error || actionError) && <div className="text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-4 shadow-card">{error || actionError}</div>}

      <QuickAddBar projects={projects.length ? projects : (project ? [project] : [])} defaultProjectId={projectId} onCreated={() => void refresh()} />

      <div className="tf-panel p-5">
        <h3 className="text-sm font-semibold text-slate-900 mb-1">{editing ? 'Edit task' : 'Add a detailed task'}</h3>
        <p className="text-xs text-slate-500 mb-3">{editing ? 'Update the details of this task.' : 'Set status, priority, due date, and description.'}</p>
        <TaskForm projects={projects.length ? projects : (project ? [project] : [])} defaultProjectId={projectId} initial={editing ?? undefined} onSubmit={editing ? handleUpdate : handleCreate} onCancel={editing ? () => setEditing(null) : undefined} />
      </div>

      <div className="tf-panel p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Tasks</h3>
            <p className="text-xs text-slate-500 tabular-nums">{tasks.length} shown · click the circle to advance status</p>
          </div>
          {project && <span className="text-[11px] text-slate-400">Created {formatDate(project.created_at)}</span>}
        </div>
        <TaskFilters q={filters.q} status={filters.status} priority={filters.priority} onChange={setFilters} />
        {loading ? <div className="space-y-2 py-4">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-11 w-full" />)}</div> : (
          <TaskList tasks={tasks} projects={projects} grouped onStatusChange={handleStatusChange} onEdit={setEditing} onDelete={handleDelete} />
        )}
      </div>
    </div>
  )
}
