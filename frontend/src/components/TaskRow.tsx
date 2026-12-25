import { Link } from 'react-router-dom'
import type { Project, Task, TaskPriority, TaskStatus } from '../api/types'
import { openTask } from '../events'
import { formatDate, isOverdue } from '../utils/format'
import { PriorityBadge } from './Badges'

interface Props {
  task: Task
  projects: Project[]
  showProject?: boolean
  compact?: boolean
  onStatusChange?: (task: Task, status: TaskStatus) => void
  onPriorityChange?: (task: Task, priority: TaskPriority) => void
  onEdit?: (task: Task) => void
  onDelete?: (id: number) => void
  onOpen?: (task: Task) => void
  selected?: boolean
}

const nextStatus: Record<TaskStatus, TaskStatus> = { todo: 'in_progress', in_progress: 'done', done: 'todo' }
const statusDot: Record<TaskStatus, string> = {
  todo: 'border-slate-300 bg-white hover:border-slate-400',
  in_progress: 'border-brand-500 bg-brand-500 hover:bg-brand-600',
  done: 'border-emerald-500 bg-emerald-500 hover:bg-emerald-600',
}
const statusRing: Record<TaskStatus, string> = {
  todo: 'ring-slate-200',
  in_progress: 'ring-brand-100',
  done: 'ring-emerald-100',
}

export default function TaskRow({ task, projects, showProject = false, compact = false, onStatusChange, onPriorityChange, onEdit, onDelete, onOpen, selected }: Props) {
  const overdue = isOverdue(task.due_date, task.status)
  const projectName = projects.find(p => p.id === task.project_id)?.name ?? `Project #${task.project_id}`

  return (
    <div data-task-id={task.id} className={`tf-row group flex items-center gap-3 rounded-lg transition-colors ${selected ? 'bg-brand-50 ring-1 ring-inset ring-brand-100' : 'hover:bg-slate-50/90'} ${compact ? 'px-2.5 py-2' : 'px-3 py-2.5'}`}>
      {onStatusChange ? (
        <button
          type="button"
          onClick={() => onStatusChange(task, nextStatus[task.status])}
          title={`Status: ${task.status.replace('_', ' ')} — click to advance`}
          aria-label={`Change status of ${task.title}`}
          className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-2 ring-2 transition-all ${statusDot[task.status]} ${statusRing[task.status]}`}
        >
          {task.status === 'done' && <svg className="h-3 w-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4.5 4.5L19 7" /></svg>}
          {task.status === 'in_progress' && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
        </button>
      ) : (
        <span className={`h-[18px] w-[18px] shrink-0 rounded-full border-2 ring-2 ${statusDot[task.status]} ${statusRing[task.status]}`} />
      )}

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 min-w-0">
          <button type="button" onClick={() => onOpen ? onOpen(task) : openTask(task.id)} className={`truncate text-left text-sm font-medium hover:text-brand-600 ${task.status === 'done' ? 'text-slate-400 line-through' : 'text-slate-800'}`}>{task.title}</button>
          {overdue && <span className="shrink-0 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-600 ring-1 ring-inset ring-rose-100">Overdue</span>}
        </div>
        {(showProject || (!compact && task.description)) && (
          <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-400 min-w-0">
            {showProject && <span className="truncate">{projectName}</span>}
            {showProject && task.description && <span>·</span>}
            {!compact && task.description && <span className="truncate">{task.description}</span>}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {onPriorityChange ? (
          <select
            aria-label={`Priority of ${task.title}`}
            value={task.priority}
            onChange={e => onPriorityChange(task, e.target.value as TaskPriority)}
            className="rounded-full border-0 bg-slate-100/80 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-200/70 focus:outline-none focus:ring-2 focus:ring-brand-100 cursor-pointer"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        ) : <PriorityBadge priority={task.priority} />}
        {task.due_date && <span className={`hidden sm:inline text-[11px] tabular-nums ${overdue ? 'text-rose-600 font-medium' : 'text-slate-400'}`}>{formatDate(task.due_date)}</span>}
        <div className="hidden group-hover:flex items-center gap-1 ml-1">
          {showProject && <Link to={`/projects/${task.project_id}`} className="rounded-md px-2 py-1 text-[11px] font-medium text-brand-600 hover:bg-brand-50" title="Open project">Open</Link>}
          {onEdit && <button onClick={() => onEdit(task)} className="rounded-md px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-200">Edit</button>}
          {onDelete && <button onClick={() => onDelete(task.id)} className="rounded-md px-2 py-1 text-[11px] font-medium text-rose-600 hover:bg-rose-50">Delete</button>}
        </div>
      </div>
    </div>
  )
}
