import type { Project, TaskPriority, TaskStatus } from '../api/types'

interface Props {
  q: string
  status: string
  priority: string
  onChange: (next: { q: string; status: string; priority: string }) => void
  projects?: Project[]
  projectId?: string
  onProjectChange?: (projectId: string) => void
}

export default function TaskFilters({ q, status, priority, onChange, projects, projectId, onProjectChange }: Props) {
  const cols = projects ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-3'
  return (
    <div className={`grid grid-cols-1 ${cols} gap-3`}>
      <div>
        <label htmlFor="filter-search" className="block text-sm font-medium text-slate-700 mb-1">Search</label>
        <input id="filter-search" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100" value={q} onChange={e => onChange({ q: e.target.value, status, priority })} placeholder="Search title or description" />
      </div>
      <div>
        <label htmlFor="filter-status" className="block text-sm font-medium text-slate-700 mb-1">Status</label>
        <select id="filter-status" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100" value={status} onChange={e => onChange({ q, status: e.target.value as TaskStatus | '', priority })}>
          <option value="">All statuses</option>
          <option value="todo">To do</option>
          <option value="in_progress">In progress</option>
          <option value="done">Done</option>
        </select>
      </div>
      <div>
        <label htmlFor="filter-priority" className="block text-sm font-medium text-slate-700 mb-1">Priority</label>
        <select id="filter-priority" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100" value={priority} onChange={e => onChange({ q, status, priority: e.target.value as TaskPriority | '' })}>
          <option value="">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>
      {projects && onProjectChange && (
        <div>
          <label htmlFor="filter-project" className="block text-sm font-medium text-slate-700 mb-1">Project</label>
          <select id="filter-project" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100" value={projectId ?? ''} onChange={e => onProjectChange(e.target.value)}>
            <option value="">All projects</option>
            {projects.map(p => <option key={p.id} value={String(p.id)}>{p.name}</option>)}
          </select>
        </div>
      )}
    </div>
  )
}
