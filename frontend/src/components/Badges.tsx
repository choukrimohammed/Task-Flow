import type { TaskPriority, TaskStatus } from '../api/types'
import { priorityLabel, statusLabel } from '../utils/format'

const statusStyles: Record<TaskStatus, string> = {
  todo: 'bg-slate-200 text-slate-800',
  in_progress: 'bg-blue-100 text-blue-800 ring-1 ring-inset ring-blue-200',
  done: 'bg-emerald-100 text-emerald-800 ring-1 ring-inset ring-emerald-200',
}

const priorityStyles: Record<TaskPriority, string> = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-100',
  high: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-100',
}

export function StatusBadge({ status }: { status: TaskStatus }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[status]}`}>{statusLabel(status)}</span>
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${priorityStyles[priority]}`}>{priorityLabel(priority)}</span>
}
