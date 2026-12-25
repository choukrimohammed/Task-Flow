import { Link } from 'react-router-dom'
import type { Project, Task } from '../api/types'
import { formatDate, isOverdue } from '../utils/format'
import { PriorityBadge, StatusBadge } from './Badges'

interface Props {
  tasks: Task[]
  projects: Project[]
}

export default function RecentTasks({ tasks, projects }: Props) {
  const projectName = (id: number) => projects.find(p => p.id === id)?.name ?? `Project #${id}`

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-card">
      <div className="flex items-center justify-between mb-4 gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Recent tasks</h3>
          <p className="text-sm text-slate-500">Latest activity across your projects</p>
        </div>
        <Link to="/projects" className="text-sm font-medium text-brand-600 hover:text-brand-700 whitespace-nowrap">Manage projects</Link>
      </div>
      {tasks.length === 0 ? (
        <p className="text-sm text-slate-500 py-6">No tasks yet.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {tasks.map(t => (
            <li key={t.id} className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-medium text-slate-800 truncate">{t.title}</div>
                <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>{projectName(t.project_id)}</span>
                  <span>·</span>
                  <span className={isOverdue(t.due_date, t.status) ? 'text-rose-600 font-medium' : ''}>Due {formatDate(t.due_date)}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <StatusBadge status={t.status} />
                <PriorityBadge priority={t.priority} />
                <Link to={`/projects/${t.project_id}`} className="text-xs font-medium text-brand-600 hover:text-brand-700 ml-1 whitespace-nowrap">View</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
