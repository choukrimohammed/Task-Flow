import { Link } from 'react-router-dom'
import type { Project, Task } from '../api/types'
import EmptyState from './EmptyState'

interface Props {
  projects: Project[]
  tasks?: Task[]
  onDelete: (id: number) => void
}

export default function ProjectList({ projects, tasks = [], onDelete }: Props) {
  if (projects.length === 0) {
    return <EmptyState compact title="No projects yet" description="Create your first project in the panel on the left to organize tasks." />
  }
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {projects.map(p => {
        const projectTasks = tasks.filter(t => t.project_id === p.id)
        const total = projectTasks.length
        const done = projectTasks.filter(t => t.status === 'done').length
        const pct = total > 0 ? Math.round((done / total) * 100) : 0
        return (
          <div key={p.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-card hover:border-brand-100 transition-colors flex flex-col">
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 7.5A1.75 1.75 0 0 1 5.5 5.75h3.38c.46 0 .9.18 1.23.51l.88.88c.33.33.77.51 1.23.51h6.28a1.75 1.75 0 0 1 1.75 1.75v7.85a1.75 1.75 0 0 1-1.75 1.75H5.5a1.75 1.75 0 0 1-1.75-1.75V7.5Z" />
                </svg>
              </div>
              <span className="text-xs font-medium text-slate-500 bg-slate-50 rounded-full px-2.5 py-1">{total} {total === 1 ? 'task' : 'tasks'}</span>
            </div>
            <Link to={`/projects/${p.id}`} className="mt-4 text-base font-semibold text-slate-900 hover:text-brand-600 transition-colors truncate">{p.name}</Link>
            <p className="mt-1 text-sm text-slate-500 line-clamp-2 min-h-[2.5rem]">{p.description || 'No description'}</p>
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
                <span>Progress</span>
                <span className="font-semibold text-slate-700">{pct}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${pct}%` }} />
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <Link to={`/projects/${p.id}`} className="text-xs font-semibold text-brand-600 hover:text-brand-700">Open project &rarr;</Link>
              <button onClick={() => onDelete(p.id)} className="px-3 py-1.5 text-xs font-medium rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50">Delete</button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
