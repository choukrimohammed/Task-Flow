import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import type { DashboardStats, Project, Task, TaskStatus } from '../api/types'
import StatCard from '../components/StatCard'
import ProgressChart from '../components/ProgressChart'
import ProjectCard from '../components/ProjectCard'
import QuickAddBar from '../components/QuickAddBar'
import TaskList from '../components/TaskList'
import EmptyState from '../components/EmptyState'
import { useToast } from '../components/Toaster'
import Skeleton from '../components/Skeleton'
import { DATA_CHANGED_EVENT, openTask, requestQuickCapture } from '../events'
import { formatDate, isOverdue, statusLabel } from '../utils/format'

function CardIcon({ kind }: { kind: 'folder' | 'list' | 'clock' | 'play' | 'check' | 'alert' }) {
  const paths: Record<typeof kind, string> = {
    folder: 'M3.75 7.5A1.75 1.75 0 0 1 5.5 5.75h3.38c.46 0 .9.18 1.23.51l.88.88c.33.33.77.51 1.23.51h6.28a1.75 1.75 0 0 1 1.75 1.75v7.85a1.75 1.75 0 0 1-1.75 1.75H5.5a1.75 1.75 0 0 1-1.75-1.75V7.5Z',
    list: 'M9 6.75h11.25M9 12h11.25M9 17.25h11.25M4.5 6.75h.01M4.5 12h.01M4.5 17.25h.01',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13.5V12l2.25 2.25',
    play: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-2.25-6 4.5-3-4.5-3v6Z',
    check: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-3.75-9.25L10.5 13.5l5.25-5.25',
    alert: 'M12 3.75 21 19.5H3L12 3.75Zm0 5.25v4.5m0 3h.01',
  }
  return <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d={paths[kind]} /></svg>
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [error, setError] = useState<string | null>(null)
  const { notify } = useToast()

  const load = useCallback(() => {
    Promise.all([api.getDashboard(), api.listTasks(), api.listProjects()])
      .then(([s, t, p]) => { setStats(s); setTasks(t); setProjects(p); setError(null) })
      .catch(e => setError(e instanceof Error ? e.message : 'Failed to load dashboard'))
  }, [])

  useEffect(() => { load() }, [load])
  useEffect(() => {
    window.addEventListener(DATA_CHANGED_EVENT, load)
    return () => window.removeEventListener(DATA_CHANGED_EVENT, load)
  }, [load])

  async function handleStatusChange(task: Task, status: TaskStatus) {
    try { await api.updateTask(task.id, { status }); load(); notify('Status updated', 'info') } catch (e) { const msg = e instanceof Error ? e.message : 'Failed to update task'; setError(msg); notify(msg, 'error') }
  }

  if (error && !stats) return <div className="text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-4 shadow-card">{error}</div>
  if (!stats) return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-[240px] rounded-xl" />)}</div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5"><Skeleton className="h-80 rounded-xl" /><Skeleton className="h-80 rounded-xl" /></div>
    </div>
  )

  const activeTasks = tasks.filter(t => t.status !== 'done')
  const focusTasks = [...activeTasks].sort((a, b) => {
    const ao = isOverdue(a.due_date, a.status) ? 0 : 1
    const bo = isOverdue(b.due_date, b.status) ? 0 : 1
    if (ao !== bo) return ao - bo
    return (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999')
  }).slice(0, 8)
  const attention = tasks.filter(t => isOverdue(t.due_date, t.status) || (t.status !== 'done' && t.due_date && !isOverdue(t.due_date, t.status)))
    .sort((a, b) => (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999')).slice(0, 5)
  const activity = tasks.slice().sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, 6)
  const healthSegments = [
    { status: 'done', label: 'Done', count: stats.done_tasks, bar: 'bg-emerald-500', dot: 'bg-emerald-500' },
    { status: 'in_progress', label: 'In progress', count: stats.in_progress_tasks, bar: 'bg-brand-500', dot: 'bg-brand-500' },
    { status: 'todo', label: 'To do', count: stats.todo_tasks, bar: 'bg-slate-300', dot: 'bg-slate-300' },
  ]
  const pct = (n: number) => stats.total_tasks > 0 ? `${Math.round((n / stats.total_tasks) * 100)}%` : '0%'

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Total tasks" value={stats.total_tasks} tone="blue" icon={<CardIcon kind="list" />} subtext="Across all projects" signal={pct(stats.todo_tasks) + ' to do'} to="/tasks" />
        <StatCard label="Done" value={stats.done_tasks} tone="emerald" icon={<CardIcon kind="check" />} subtext="Completed" signal={pct(stats.done_tasks)} to="/tasks?status=done" />
        <StatCard label="In progress" value={stats.in_progress_tasks} tone="amber" icon={<CardIcon kind="play" />} subtext="Actively worked" signal={pct(stats.in_progress_tasks)} to="/tasks?status=in_progress" />
        <StatCard label="Overdue" value={stats.overdue_tasks} tone={stats.overdue_tasks > 0 ? 'rose' : 'slate'} icon={<CardIcon kind="alert" />} subtext="Past due date" signal={stats.overdue_tasks > 0 ? 'Needs action' : 'Clear'} to="/tasks?overdue=1" />
      </div>

      <div className="mt-11 grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="tf-panel p-5">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Recent tasks</h3>
              <p className="text-xs text-slate-500">{stats.total_projects} projects · {stats.todo_tasks} to do · click the circle to advance status</p>
            </div>
            <Link to="/tasks" className="text-xs font-semibold text-brand-600 hover:text-brand-700 whitespace-nowrap">All tasks &rarr;</Link>
          </div>
          <div className="mb-3 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2.5">
            <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-slate-500">
              <span>Status health</span>
              <span className="tabular-nums">{pct(stats.done_tasks)} complete</span>
            </div>
            <div className="mt-2 flex h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80" role="img" aria-label="Task status distribution">
              {healthSegments.map(s => <div key={s.status} className={s.bar} style={{ width: pct(s.count) }} title={`${s.label}: ${s.count}`} />)}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-[10px] text-slate-500">
              {healthSegments.map(s => (
                <span key={s.status} className="inline-flex items-center gap-1.5"><span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />{s.label} <span className="tabular-nums font-semibold text-slate-700">{s.count}</span></span>
              ))}
            </div>
          </div>
          <div className="mb-3"><QuickAddBar projects={projects} onCreated={load} /></div>
          <TaskList tasks={focusTasks} projects={projects} grouped showProject onStatusChange={handleStatusChange} compact />
        </div>

        <div className="space-y-5">
          <ProgressChart stats={stats} />
          <div className="tf-panel p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-900">Needs attention</h3>
              <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-rose-600">{stats.overdue_tasks} overdue</span>
            </div>
            {attention.length === 0 ? (
              <EmptyState compact title="All clear" description="Nothing overdue or due soon." />
            ) : (
              <ul className="divide-y divide-slate-100">
                {attention.map(t => {
                  const overdue = isOverdue(t.due_date, t.status)
                  return (
                    <li key={t.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <button onClick={() => openTask(t.id)} className="block w-full truncate text-left text-xs font-medium text-slate-800 hover:text-brand-600">{t.title}</button>
                        <div className={`text-[11px] mt-0.5 ${overdue ? 'text-rose-600 font-medium' : 'text-slate-400'}`}>{overdue ? 'Overdue · ' : ''}{formatDate(t.due_date)}</div>
                      </div>
                      <span className={`h-2 w-2 rounded-full shrink-0 ${t.priority === 'high' ? 'bg-rose-500' : t.priority === 'medium' ? 'bg-amber-400' : 'bg-slate-300'}`} title={`${t.priority} priority`} />
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
          <div className="tf-panel p-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-slate-900">Recent activity</h3>
              <span className="text-[11px] text-slate-400">Latest updates</span>
            </div>
            {activity.length === 0 ? (
              <EmptyState compact title="No activity yet" description="Capture a task to start your timeline." action={<button onClick={() => requestQuickCapture()} className="tf-btn-primary text-xs py-1.5">Quick capture</button>} />
            ) : (
              <ul className="divide-y divide-slate-100">
                {activity.map(t => (
                  <li key={t.id} className="flex items-center gap-3 py-2.5">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${t.status === 'done' ? 'bg-emerald-500' : t.status === 'in_progress' ? 'bg-brand-500' : 'bg-slate-300'}`} />
                    <div className="min-w-0 flex-1">
                      <button onClick={() => openTask(t.id)} className="block w-full truncate text-left text-xs font-medium text-slate-800 hover:text-brand-600">{t.title}</button>
                      <div className="text-[11px] text-slate-400 truncate">{statusLabel(t.status)} · {projects.find(p => p.id === t.project_id)?.name ?? `Project #${t.project_id}`}</div>
                    </div>
                    <span className="shrink-0 text-[10px] tabular-nums text-slate-400">{formatDate(t.updated_at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Projects</h3>
            <p className="text-xs text-slate-500">Health and progress across your workspaces</p>
          </div>
          <Link to="/projects" className="text-xs font-semibold text-brand-600 hover:text-brand-700">View all &rarr;</Link>
        </div>
        {projects.length === 0 ? (
          <div className="tf-panel"><EmptyState compact title="No projects yet" description="Create a project to group tasks and track progress." action={<Link to="/projects?new=1" className="tf-btn-primary text-xs py-1.5">Create project</Link>} /></div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map(p => <ProjectCard key={p.id} project={p} tasks={tasks.filter(t => t.project_id === p.id)} />)}
          </div>
        )}
      </section>
    </div>
  )
}
