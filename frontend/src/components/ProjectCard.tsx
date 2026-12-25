import { Link } from 'react-router-dom'
import type { Project, Task } from '../api/types'
import { isOverdue } from '../utils/format'

interface Props {
  project: Project
  tasks: Task[]
}

export default function ProjectCard({ project, tasks }: Props) {
  const total = tasks.length
  const done = tasks.filter(t => t.status === 'done').length
  const inProgress = tasks.filter(t => t.status === 'in_progress').length
  const overdue = tasks.filter(t => isOverdue(t.due_date, t.status)).length
  const pct = total > 0 ? Math.round((done / total) * 100) : 0
  const health = overdue > 0 ? { label: 'At risk', cls: 'bg-rose-50 text-rose-700 ring-rose-100' }
    : total === 0 ? { label: 'Empty', cls: 'bg-slate-100 text-slate-600 ring-slate-200' }
    : pct === 100 ? { label: 'Complete', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-100' }
    : { label: 'On track', cls: 'bg-brand-50 text-brand-700 ring-brand-100' }

  return (
    <Link to={`/projects/${project.id}`} className="group block rounded-xl border border-slate-200/80 bg-white p-5 shadow-card hover:border-brand-200 hover:shadow-soft transition-all duration-150">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 7.5A1.75 1.75 0 0 1 5.5 5.75h3.38c.46 0 .9.18 1.23.51l.88.88c.33.33.77.51 1.23.51h6.28a1.75 1.75 0 0 1 1.75 1.75v7.85a1.75 1.75 0 0 1-1.75 1.75H5.5a1.75 1.75 0 0 1-1.75-1.75V7.5Z" /></svg>
        </div>
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${health.cls}`}>{health.label}</span>
      </div>

      <h3 className="mt-4 text-sm font-semibold text-slate-900 group-hover:text-brand-600 transition-colors truncate">{project.name}</h3>
      <p className="mt-1 text-xs text-slate-500 line-clamp-2 min-h-[2rem]">{project.description || 'No description'}</p>

      <div className="mt-4">
        <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1.5">
          <span>{done} of {total} complete</span>
          <span className="font-semibold tabular-nums text-slate-700">{pct}%</span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
          <div className={`h-full rounded-full transition-all ${overdue > 0 ? 'bg-rose-500' : 'bg-brand-600'}`} style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <span className="tabular-nums">{inProgress} active{overdue > 0 ? ` · ${overdue} overdue` : ''}</span>
        <span className="font-semibold text-brand-600 group-hover:text-brand-700">Open &rarr;</span>
      </div>
    </Link>
  )
}
