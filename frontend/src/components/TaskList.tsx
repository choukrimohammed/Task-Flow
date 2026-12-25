import { useState } from 'react'
import type { Project, Task, TaskPriority, TaskStatus } from '../api/types'
import { requestQuickCapture } from '../events'
import EmptyState from './EmptyState'
import TaskRow from './TaskRow'

interface Props {
  tasks: Task[]
  projects: Project[]
  onEdit?: (task: Task) => void
  onDelete?: (id: number) => void
  onToggleDone?: (task: Task) => void
  onStatusChange?: (task: Task, status: TaskStatus) => void
  onPriorityChange?: (task: Task, priority: TaskPriority) => void
  grouped?: boolean
  showProject?: boolean
  compact?: boolean
  onOpen?: (task: Task) => void
  selectedId?: number | null
}

const groups: { status: TaskStatus; label: string; dot: string }[] = [
  { status: 'in_progress', label: 'In progress', dot: 'bg-brand-500' },
  { status: 'todo', label: 'To do', dot: 'bg-slate-300' },
  { status: 'done', label: 'Done', dot: 'bg-emerald-500' },
]

export default function TaskList({ tasks, projects, onEdit, onDelete, onToggleDone, onStatusChange, onPriorityChange, grouped = false, showProject = false, compact = false, onOpen, selectedId }: Props) {
  const [collapsed, setCollapsed] = useState<string[]>([])

  function toggleGroup(status: string) {
    setCollapsed(prev => prev.includes(status) ? prev.filter(s => s !== status) : [...prev, status])
  }

  function handleStatus(task: Task, status: TaskStatus) {
    if (onStatusChange) { onStatusChange(task, status); return }
    if (onToggleDone && ((status === 'done') !== (task.status === 'done'))) onToggleDone(task)
  }

  const renderRow = (task: Task) => (
    <TaskRow
      key={task.id}
      task={task}
      projects={projects}
      showProject={showProject}
      compact={compact}
      onStatusChange={(onStatusChange || onToggleDone) ? handleStatus : undefined}
      onPriorityChange={onPriorityChange}
      onEdit={onEdit}
      onDelete={onDelete}
      onOpen={onOpen}
      selected={selectedId === task.id}
    />
  )

  if (tasks.length === 0) {
    return <EmptyState compact title="No tasks here" description="Add a task with Quick capture (C) or adjust your filters to see more." action={<button onClick={() => requestQuickCapture()} className="tf-btn-primary text-xs py-1.5">Quick capture</button>} />
  }

  if (!grouped) return <div className="space-y-0.5">{tasks.map(renderRow)}</div>

  return (
    <div className="space-y-4">
      {groups.map(g => {
        const items = tasks.filter(t => t.status === g.status)
        if (items.length === 0) return null
        const isCollapsed = collapsed.includes(g.status)
        return (
          <div key={g.status}>
            <button onClick={() => toggleGroup(g.status)} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-slate-50 transition-colors">
              <svg className={`h-3.5 w-3.5 text-slate-400 transition-transform ${isCollapsed ? '' : 'rotate-90'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="m9 6 6 6-6 6" /></svg>
              <span className={`h-2 w-2 rounded-full ${g.dot}`} />
              <span className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-600">{g.label}</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-slate-500">{items.length}</span>
            </button>
            {!isCollapsed && <div className="mt-1 space-y-0.5">{items.map(renderRow)}</div>}
          </div>
        )
      })}
    </div>
  )
}
