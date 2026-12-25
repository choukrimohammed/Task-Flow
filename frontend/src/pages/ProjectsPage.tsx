import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../api/client'
import type { Task } from '../api/types'
import ProjectForm from '../components/ProjectForm'
import ProjectList from '../components/ProjectList'
import { useToast } from '../components/Toaster'
import { useConfirm } from '../components/ConfirmDialog'
import Skeleton from '../components/Skeleton'
import { DATA_CHANGED_EVENT } from '../events'
import { useProjects } from '../hooks/useProjects'
import { isOverdue } from '../utils/format'

export default function ProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { projects, loading, error, createProject, deleteProject } = useProjects()
  const [tasks, setTasks] = useState<Task[]>([])
  const [actionError, setActionError] = useState<string | null>(null)
  const { notify } = useToast()
  const { confirm } = useConfirm()

  useEffect(() => {
    const load = () => api.listTasks().then(setTasks).catch(() => setTasks([]))
    load()
    window.addEventListener(DATA_CHANGED_EVENT, load)
    return () => window.removeEventListener(DATA_CHANGED_EVENT, load)
  }, [projects])

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      document.getElementById('project-name')?.focus()
      const next = new URLSearchParams(searchParams)
      next.delete('new')
      setSearchParams(next, { replace: true })
    }
  }, [searchParams, setSearchParams])

  async function handleCreate(payload: { name: string; description?: string | null }) {
    setActionError(null)
    try {
      await createProject(payload)
      notify('Project created')
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to create project'
      setActionError(msg)
      notify(msg, 'error')
    }
  }

  async function handleDelete(id: number) {
    if (!await confirm('Delete this project and all its tasks? This cannot be undone.')) return
    setActionError(null)
    try {
      await deleteProject(id)
      notify('Project deleted', 'info')
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to delete project'
      setActionError(msg)
      notify(msg, 'error')
    }
  }

  const overdue = tasks.filter(t => isOverdue(t.due_date, t.status)).length
  const done = tasks.filter(t => t.status === 'done').length

  return (
    <div className="space-y-6">
      {(error || actionError) && <div className="text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-4 shadow-card">{error || actionError}</div>}

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium tabular-nums text-slate-600">{projects.length} projects</span>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-medium tabular-nums text-emerald-700">{done} tasks done</span>
        <span className={`rounded-full px-2.5 py-1 font-medium tabular-nums ${overdue > 0 ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>{overdue} overdue</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        <div className="tf-panel p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-1">New project</h3>
          <p className="text-xs text-slate-500 mb-4">Set up a workspace to organize tasks.</p>
          <ProjectForm submitLabel="Create project" onSubmit={handleCreate} />
        </div>
        <div className="lg:col-span-2 tf-panel p-5">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-slate-900">All projects</h3>
            <p className="text-xs text-slate-500">{loading ? 'Loading...' : `${projects.length} ${projects.length === 1 ? 'project' : 'projects'}`}</p>
          </div>
          {loading ? <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}</div> : <ProjectList projects={projects} tasks={tasks} onDelete={handleDelete} />}
        </div>
      </div>
    </div>
  )
}
