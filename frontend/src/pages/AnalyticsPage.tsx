import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import type { DashboardStats, Project, Task } from '../api/types'
import ProgressChart from '../components/ProgressChart'
import EmptyState from '../components/EmptyState'
import Skeleton from '../components/Skeleton'
import { ActivityHeatmap, Sparkline, TrendChart, type TrendPoint } from '../components/AnalyticsCharts'
import { DATA_CHANGED_EVENT, openTask } from '../events'
import { useToast } from '../components/Toaster'
import { formatDate, isOverdue } from '../utils/format'

type Range = 7 | 14 | 30

function dayKey(d: Date) {
  return d.toISOString().slice(0, 10)
}

export default function AnalyticsPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [error, setError] = useState<string | null>(null)
  const [range, setRange] = useState<Range>(7)
  const { notify } = useToast()

  useEffect(() => {
    const load = () => {
      Promise.all([api.getDashboard(), api.listProjects(), api.listTasks()])
        .then(([s, p, t]) => { setStats(s); setProjects(p); setTasks(t); setError(null) })
        .catch(e => setError(e instanceof Error ? e.message : 'Failed to load analytics'))
    }
    load()
    window.addEventListener(DATA_CHANGED_EVENT, load)
    return () => window.removeEventListener(DATA_CHANGED_EVENT, load)
  }, [])

  const trend: TrendPoint[] = useMemo(() => {
    if (!tasks.length) return []
    return Array.from({ length: range }, (_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - (range - 1 - i))
      const day = dayKey(d)
      return {
        day,
        label: new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' }),
        created: tasks.filter(t => t.created_at.slice(0, 10) === day).length,
        completed: tasks.filter(t => t.status === 'done' && t.updated_at.slice(0, 10) === day).length,
      }
    })
  }, [tasks, range])

  const heatmapDays = useMemo(() => {
    const today = new Date()
    const dow = (today.getDay() + 6) % 7
    const start = new Date(today)
    start.setDate(start.getDate() - dow - 28)
    return Array.from({ length: 35 }, (_, i) => {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      const day = dayKey(d)
      return { day, count: tasks.filter(t => t.created_at.slice(0, 10) === day).length }
    })
  }, [tasks])

  const workload = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    const day = dayKey(d)
    return {
      day,
      label: new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' }),
      count: tasks.filter(t => t.status !== 'done' && t.due_date?.slice(0, 10) === day).length,
    }
  }), [tasks])

  if (error) return <div className="text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-4 shadow-card">{error}</div>
  if (!stats) return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5"><Skeleton className="h-72 rounded-xl" /><Skeleton className="h-72 rounded-xl lg:col-span-2" /></div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5"><Skeleton className="h-64 rounded-xl" /><Skeleton className="h-64 rounded-xl" /></div>
    </div>
  )

  const createdSeries = trend.map(d => d.created)
  const doneSeries = trend.map(d => d.completed)
  const total = Math.max(1, stats.total_tasks)
  const statusSegments = [
    { label: 'Done', value: stats.done_tasks, color: '#10b981' },
    { label: 'In progress', value: stats.in_progress_tasks, color: 'rgb(var(--tf-brand-600))' },
    { label: 'To do', value: stats.todo_tasks, color: '#94a3b8' },
    { label: 'Overdue', value: stats.overdue_tasks, color: '#f43f5e' },
  ]
  const priorityBars = [
    { label: 'High', value: tasks.filter(t => t.priority === 'high').length, color: 'bg-rose-500', pct: tasks.filter(t => t.priority === 'high').length },
    { label: 'Medium', value: tasks.filter(t => t.priority === 'medium').length, color: 'bg-amber-500', pct: tasks.filter(t => t.priority === 'medium').length },
    { label: 'Low', value: tasks.filter(t => t.priority === 'low').length, color: 'bg-slate-400', pct: tasks.filter(t => t.priority === 'low').length },
  ]
  const maxPriority = Math.max(1, ...priorityBars.map(b => b.value))
  const maxWorkload = Math.max(1, ...workload.map(w => w.count))
  const overdueTasks = tasks.filter(t => isOverdue(t.due_date, t.status))
  const upcomingTasks = tasks.filter(t => t.status !== 'done' && t.due_date && !isOverdue(t.due_date, t.status))
    .sort((a, b) => (a.due_date ?? '').localeCompare(b.due_date ?? '')).slice(0, 5)

  function exportCsv() {
    const header = 'id,title,status,priority,project_id,due_date,created_at'
    const rows = tasks.map(t => [t.id, `"${t.title.replace(/"/g, '""')}"`, t.status, t.priority, t.project_id ?? '', t.due_date ?? '', t.created_at].join(','))
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'taskflow-tasks.csv'
    a.click()
    URL.revokeObjectURL(url)
    notify('Tasks exported to CSV', 'success')
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1">
          {([7, 14, 30] as const).map(r => (
            <button key={r} type="button" onClick={() => setRange(r)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${range === r ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}>{r} days</button>
          ))}
        </div>
        <button type="button" onClick={exportCsv} className="tf-btn-ghost text-xs">
          <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M10 3v9m0 0-3.5-3.5M10 12l3.5-3.5M4 14v2.5h12V14" /></svg>
          Export CSV
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="tf-panel p-4 border-l-[3px] border-l-rose-500">
          <div className="flex items-start justify-between gap-2"><div className="text-[11px] font-medium text-slate-500">Overdue</div><Sparkline values={createdSeries} color="#f43f5e" /></div>
          <div className="text-2xl font-semibold tabular-nums text-rose-600 mt-1">{stats.overdue_tasks}</div>
          <div className="text-[11px] text-slate-400 mt-1">Past due date</div>
        </div>
        <div className="tf-panel p-4 border-l-[3px] border-l-amber-500">
          <div className="flex items-start justify-between gap-2"><div className="text-[11px] font-medium text-slate-500">In progress</div><Sparkline values={doneSeries} color="#f59e0b" /></div>
          <div className="text-2xl font-semibold tabular-nums text-amber-600 mt-1">{stats.in_progress_tasks}</div>
          <div className="text-[11px] text-slate-400 mt-1">Actively worked</div>
        </div>
        <div className="tf-panel p-4 border-l-[3px] border-l-slate-400">
          <div className="flex items-start justify-between gap-2"><div className="text-[11px] font-medium text-slate-500">To do</div><Sparkline values={createdSeries} color="#94a3b8" /></div>
          <div className="text-2xl font-semibold tabular-nums text-slate-700 dark:text-slate-200 mt-1">{stats.todo_tasks}</div>
          <div className="text-[11px] text-slate-400 mt-1">Not started</div>
        </div>
        <div className="tf-panel p-4 border-l-[3px] border-l-emerald-500">
          <div className="flex items-start justify-between gap-2"><div className="text-[11px] font-medium text-slate-500">Done</div><Sparkline values={doneSeries} color="#10b981" /></div>
          <div className="text-2xl font-semibold tabular-nums text-emerald-600 mt-1">{stats.done_tasks}</div>
          <div className="text-[11px] text-slate-400 mt-1">{Math.round((stats.done_tasks / total) * 100)}% completion</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <ProgressChart stats={stats} />
        <div className="lg:col-span-2 tf-panel p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Task throughput</h3>
              <p className="text-xs text-slate-500">Created vs. completed over the last {range} days</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-500">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-brand-600" />Created</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" />Completed</span>
            </div>
          </div>
          <TrendChart data={trend} />
        </div>
      </div>

      <div className="tf-panel p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div><h3 className="text-sm font-semibold text-slate-900">Status breakdown</h3><p className="text-xs text-slate-500">{stats.total_tasks} tasks across all projects</p></div>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
            {statusSegments.map(s => <span key={s.label} className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />{s.label} {s.value}</span>)}
          </div>
        </div>
        <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          {statusSegments.map(s => <div key={s.label} style={{ width: `${(s.value / total) * 100}%`, backgroundColor: s.color }} title={`${s.label}: ${s.value}`} />)}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="tf-panel p-5 space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Priority distribution</h3>
            <p className="text-xs text-slate-500">How tasks are prioritized</p>
          </div>
          <div className="space-y-3">
            {priorityBars.map(b => (
              <div key={b.label}>
                <div className="flex items-center justify-between text-xs mb-1.5"><span className="font-medium text-slate-700 dark:text-slate-200">{b.label}</span><span className="tabular-nums text-slate-500">{b.value}</span></div>
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"><div className={`h-full rounded-full ${b.color}`} style={{ width: `${(b.value / maxPriority) * 100}%` }} /></div>
              </div>
            ))}
          </div>
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-3">Project velocity</h4>
            {projects.length === 0 ? <p className="text-xs text-slate-500">No projects yet.</p> : (
              <div className="space-y-3">
                {projects.map(p => {
                  const pt = tasks.filter(t => t.project_id === p.id)
                  const done = pt.filter(t => t.status === 'done').length
                  const prog = pt.filter(t => t.status === 'in_progress').length
                  const od = pt.filter(t => isOverdue(t.due_date, t.status)).length
                  const pct = pt.length > 0 ? Math.round((done / pt.length) * 100) : 0
                  return (
                    <div key={p.id}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <Link to={`/projects/${p.id}`} className="font-medium text-slate-700 dark:text-slate-200 hover:text-brand-600 truncate">{p.name}</Link>
                        <span className="tabular-nums text-slate-500 whitespace-nowrap ml-2">{pct}%{od > 0 ? ` · ${od} overdue` : ''}</span>
                      </div>
                      <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div className="bg-emerald-500" style={{ width: `${(done / Math.max(1, pt.length)) * 100}%` }} title={`Done: ${done}`} />
                        <div className="bg-brand-600" style={{ width: `${(prog / Math.max(1, pt.length)) * 100}%` }} title={`In progress: ${prog}`} />
                        <div className="bg-rose-500" style={{ width: `${(od / Math.max(1, pt.length)) * 100}%` }} title={`Overdue: ${od}`} />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        <div className="tf-panel p-5 space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Contribution activity</h3>
            <p className="text-xs text-slate-500">When tasks were created over the last 5 weeks</p>
          </div>
          <ActivityHeatmap days={heatmapDays} />
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-3">Upcoming workload (next 7 days)</h4>
            <div className="flex h-24 items-end gap-2">
              {workload.map(w => (
                <div key={w.day} className="flex flex-1 flex-col items-center gap-1.5" title={`${w.count} due on ${w.day}`}>
                  <div className="flex h-16 w-full items-end justify-center">
                    <div className="w-full max-w-[32px] rounded-t-md bg-brand-500/80 transition-all" style={{ height: `${(w.count / maxWorkload) * 100}%` }} />
                  </div>
                  <span className="text-[10px] font-medium text-slate-400">{w.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="tf-panel p-5">
        <div className="mb-3 flex items-center justify-between">
          <div><h3 className="text-sm font-semibold text-slate-900">Attention & upcoming</h3><p className="text-xs text-slate-500">Overdue and nearest deadlines</p></div>
          <Link to="/tasks?overdue=1" className="text-xs font-semibold text-brand-600 hover:text-brand-700">View overdue</Link>
        </div>
        {overdueTasks.length === 0 && upcomingTasks.length === 0 ? (
          <EmptyState compact title="All clear" description="Nothing overdue or due soon." />
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {[...overdueTasks, ...upcomingTasks].map(t => (
              <li key={t.id} className="py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">{t.title}</div>
                  <div className={`text-[11px] mt-0.5 ${isOverdue(t.due_date, t.status) ? 'text-rose-600 font-medium' : 'text-slate-400'}`}>{isOverdue(t.due_date, t.status) ? 'Overdue · ' : ''}Due {formatDate(t.due_date)}</div>
                </div>
                <button onClick={() => openTask(t.id)} className="text-[11px] font-semibold text-brand-600 whitespace-nowrap">Open</button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
