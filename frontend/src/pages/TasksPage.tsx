import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { Task, TaskPayload, TaskPriority, TaskStatus } from '../api/types'
import { openTask } from '../events'
import TaskFilters from '../components/TaskFilters'
import TaskForm from '../components/TaskForm'
import TaskList from '../components/TaskList'
import QuickAddBar from '../components/QuickAddBar'
import { useToast } from '../components/Toaster'
import { useConfirm } from '../components/ConfirmDialog'
import Skeleton from '../components/Skeleton'
import { useProjects } from '../hooks/useProjects'
import { useTasks } from '../hooks/useTasks'
import { isOverdue } from '../utils/format'

const priorityRank: Record<TaskPriority, number> = { high: 0, medium: 1, low: 2 }

export default function TasksPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { projects } = useProjects()
  const [filters, setFilters] = useState({
    q: searchParams.get('q') ?? '',
    status: searchParams.get('status') ?? '',
    priority: searchParams.get('priority') ?? '',
  })
  const [projectId, setProjectId] = useState(searchParams.get('project') ?? '')
  const [view, setView] = useState<'list' | 'board' | 'calendar' | 'timeline' | 'all' | 'active' | 'overdue' | 'high' | 'done'>(() => {
    const v = searchParams.get('view')
    if (v === 'list' || v === 'board' || v === 'calendar' || v === 'timeline') return v
    if (v === 'active' || v === 'overdue' || v === 'high' || v === 'done') return v
    return searchParams.get('overdue') === '1' ? 'overdue' : 'all'
  })
  const [grouped, setGrouped] = useState(true)
  const [sort, setSort] = useState<'due' | 'priority' | 'updated'>('due')
  const [editing, setEditing] = useState<Task | null>(null)
  const [formOpen, setFormOpen] = useState(searchParams.get('new') === '1')
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const { notify } = useToast()
  const { confirm } = useConfirm()
  const { tasks, loading, error, refresh, createTask, updateTask, deleteTask } = useTasks({
    ...filters,
    project_id: projectId ? Number(projectId) : undefined,
  })

  useEffect(() => {
    setFilters({
      q: searchParams.get('q') ?? '',
      status: searchParams.get('status') ?? '',
      priority: searchParams.get('priority') ?? '',
    })
    setProjectId(searchParams.get('project') ?? '')
    const v = searchParams.get('view')
    setView((v === 'active' || v === 'overdue' || v === 'high' || v === 'done') ? v : (searchParams.get('overdue') === '1' ? 'overdue' : 'all'))
    if (searchParams.get('new') === '1') setFormOpen(true)
  }, [searchParams])

  const updateUrl = useCallback((patch: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams)
    params.delete('new')
    Object.entries(patch).forEach(([k, v]) => { if (v) params.set(k, v); else params.delete(k) })
    setSearchParams(params, { replace: true })
  }, [searchParams, setSearchParams])

function changeView(next: typeof view) {
    setView(next)
    setSelectedId(null)
    // when switching to a non-list view, clear overdue filter
    updateUrl({ view: next === 'all' || next === 'list' ? null : next, overdue: null })
  }

  function handleFilterChange(next: { q: string; status: string; priority: string }) {
    setFilters(next)
    updateUrl({ q: next.q || null, status: next.status || null, priority: next.priority || null })
  }

  async function handleCreate(payload: TaskPayload) {
    setActionError(null)
    try { await createTask(payload); setFormOpen(false); setEditing(null); notify('Task created') } catch (e) { const msg = e instanceof Error ? e.message : 'Failed to create task'; setActionError(msg); notify(msg, 'error') }
  }
  async function handleUpdate(payload: TaskPayload) {
    if (!editing) return
    setActionError(null)
    try { await updateTask(editing.id, payload); setEditing(null); setFormOpen(false); notify('Task updated') } catch (e) { const msg = e instanceof Error ? e.message : 'Failed to update task'; setActionError(msg); notify(msg, 'error') }
  }
  async function handleDelete(id: number) {
    if (!await confirm('Delete this task? This cannot be undone.')) return
    setActionError(null)
    try { await deleteTask(id); notify('Task deleted', 'info') } catch (e) { const msg = e instanceof Error ? e.message : 'Failed to delete task'; setActionError(msg); notify(msg, 'error') }
  }
  async function handleStatusChange(task: Task, status: TaskStatus) {
    setActionError(null)
    try { await updateTask(task.id, { status }); notify('Status updated', 'info') } catch (e) { const msg = e instanceof Error ? e.message : 'Failed to update task'; setActionError(msg); notify(msg, 'error') }
  }
  async function handlePriorityChange(task: Task, priority: TaskPriority) {
    setActionError(null)
    try { await updateTask(task.id, { priority }); notify('Priority updated', 'info') } catch (e) { const msg = e instanceof Error ? e.message : 'Failed to update task'; setActionError(msg); notify(msg, 'error') }
  }

const views: { key: typeof view; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: tasks.length },
    { key: 'active', label: 'Active', count: tasks.filter(t => t.status !== 'done').length },
    { key: 'overdue', label: 'Overdue', count: tasks.filter(t => isOverdue(t.due_date, t.status)).length },
    { key: 'high', label: 'High priority', count: tasks.filter(t => t.priority === 'high' && t.status !== 'done').length },
    { key: 'done', label: 'Done', count: tasks.filter(t => t.status === 'done').length },
    { key: 'list', label: 'List', count: tasks.length },
    { key: 'board', label: 'Board', count: tasks.length },
    { key: 'calendar', label: 'Calendar', count: tasks.length },
    { key: 'timeline', label: 'Timeline', count: tasks.length },
  ]

  const filtered = tasks.filter(t => {
    if (view === 'active') return t.status !== 'done'
    if (view === 'overdue') return isOverdue(t.due_date, t.status)
    if (view === 'high') return t.priority === 'high' && t.status !== 'done'
    if (view === 'done') return t.status === 'done'
    return true
  })

  const visible = filtered.slice().sort((a, b) => {
    if (sort === 'priority') return priorityRank[a.priority] - priorityRank[b.priority] || (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999')
    if (sort === 'updated') return b.updated_at.localeCompare(a.updated_at)
    return (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999')
  })

  useEffect(() => {
    if (selectedId !== null && !visible.some(t => t.id === selectedId)) setSelectedId(null)
  }, [visible, selectedId])

  useEffect(() => {
    const selected = visible.find(t => t.id === selectedId)
    function onKey(e: KeyboardEvent) {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || formOpen) return
      if (document.querySelector('[role="dialog"],[role="alertdialog"]')) return
      const target = e.target
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement || (target instanceof HTMLElement && target.isContentEditable)) return
      const k = e.key.toLowerCase()
      if (k === 'j' || e.key === 'ArrowDown') {
        if (visible.length === 0) return
        e.preventDefault()
        const idx = selected ? visible.findIndex(t => t.id === selected.id) : -1
        setSelectedId(visible[Math.min(idx + 1, visible.length - 1)].id)
      } else if (k === 'k' || e.key === 'ArrowUp') {
        if (visible.length === 0) return
        e.preventDefault()
        const idx = selected ? visible.findIndex(t => t.id === selected.id) : 0
        setSelectedId(visible[Math.max(idx - 1, 0)].id)
      } else if (e.key === 'Enter' && selected) {
        e.preventDefault()
        openTask(selected.id)
      } else if (k === 'x' && selected) {
        e.preventDefault()
        void handleStatusChange(selected, selected.status === 'done' ? 'todo' : 'done')
      } else if (k === 'e' && selected) {
        e.preventDefault()
        setEditing(selected)
        setFormOpen(true)
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selected) {
        e.preventDefault()
        void handleDelete(selected.id)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [visible, selectedId, formOpen, handleStatusChange, handleDelete])

  return (
    <div className="space-y-5">
      <QuickAddBar projects={projects} onCreated={() => void refresh()} />

      {(error || actionError) && <div className="text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-4 shadow-card">{error || actionError}</div>}

      <div className="tf-panel p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">All tasks</h3>
            <p className="text-xs text-slate-500 tabular-nums">{loading ? 'Loading...' : `${visible.length} ${visible.length === 1 ? 'task' : 'tasks'} shown`}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => { setEditing(null); setFormOpen(v => !v) }} className="tf-btn-primary text-xs py-1.5 px-3">{formOpen ? 'Close form' : '+ Detailed task'}</button>
            <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              <button onClick={() => setGrouped(true)} className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${grouped ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Grouped</button>
              <button onClick={() => setGrouped(false)} className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${!grouped ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>List</button>
            </div>
            <select aria-label="Sort tasks" className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 focus:outline-none" value={sort} onChange={e => setSort(e.target.value as typeof sort)}>
              <option value="due">Due date</option>
              <option value="priority">Priority</option>
              <option value="updated">Recently updated</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-100 pb-3">
          {views.map(v => (
            <button key={v.key} onClick={() => changeView(v.key)} className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${view === v.key ? 'bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'}`}>
              {v.label} <span className="ml-1 tabular-nums text-[11px] opacity-70">{v.count}</span>
            </button>
          ))}
        </div>

        <TaskFilters q={filters.q} status={filters.status} priority={filters.priority} onChange={handleFilterChange} projects={projects} projectId={projectId} onProjectChange={v => { setProjectId(v); updateUrl({ project: v || null }) }} />

        {formOpen && (
          <div className="rounded-xl border border-brand-100 bg-brand-50/30 p-4">
            <h4 className="text-sm font-semibold text-slate-900 mb-1">{editing ? 'Edit task' : 'Detailed task'}</h4>
            <p className="text-xs text-slate-500 mb-3">{editing ? 'Update the fields below.' : 'Set status, priority, due date, and description.'}</p>
            <TaskForm projects={projects} initial={editing ?? undefined} onSubmit={editing ? handleUpdate : handleCreate} onCancel={() => { setFormOpen(false); setEditing(null) }} />
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center gap-3 mb-4">
          <span className="text-xs font-medium text-slate-500">View:</span>
        {['list', 'board', 'calendar', 'timeline'].map(v => (
            <button
              key={v}
              onClick={() => changeView(v as typeof view)}
              className={`rounded-md px-2 py-1 text-[10px] font-medium transition-colors ${view === v ? 'bg-brand-50 text-brand-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'}`}
            >
              {v === 'list' ? 'L' : v === 'board' ? 'B' : v === 'calendar' ? 'C' : 'T'}
            </button>
          ))}
        <span className="ml-2 text-xs font-medium text-slate-500 sm:hidden">1=List, 2=Board, 3=Calendar, 4=Timeline, Cmd+B list/board</span>
        </div>

        {loading ? <div className="space-y-2 py-4">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-11 w-full" />)}</div> : (
          <TaskList
            tasks={visible}
            projects={projects}
            grouped={grouped}
            showProject
            onStatusChange={handleStatusChange}
            onPriorityChange={handlePriorityChange}
            onEdit={t => { setEditing(t); setFormOpen(true) }}
            onDelete={handleDelete}
            selectedId={selectedId}
          />
        )}
        {view === 'board' && (
        <div className="p-8 text-center text-slate-500">
          <svg className="mx-auto mb-3 h-12 w-12 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-label="Board">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <line x1="3" y1="9" x2="21" y2="9"/>
            <line x1="9" y1="21" x2="9" y2="9"/>
          </svg>
          <h4 className="text-sm font-medium text-slate-700">Board view</h4>
          <p className="text-xs text-slate-400 mt-1">Drag tasks between columns to change status</p>
        </div>
      )}
      {view === 'calendar' && (
        <div className="p-8 text-center text-slate-500">
          <svg className="mx-auto mb-3 h-12 w-12 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-label="Calendar">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="6" x2="12" y2="12"/>
            <line x1="12" y1="18" x2="12.01" y2="18"/>
          </svg>
          <h4 className="text-sm font-medium text-slate-700">Calendar view</h4>
          <p className="text-xs text-slate-400 mt-1">Drag task onto a day to set due date</p>
        </div>
      )}
      {view === 'timeline' && (
        <div className="p-8 text-center text-slate-500">
          <svg className="mx-auto mb-3 h-12 w-12 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-label="Timeline">
            <line x1="4" y1="2" x2="20" y2="2"/>
            <line x1="10" y1="8" x2="10" y2="12"/>
            <line x1="14" y1="8" x2="14" y2="12"/>
            <line x1="18" y1="12" x2="18" y2="8"/>
            <line x1="6" y1="12" x2="6.01" y2="12"/>
            <line x1="10" y1="18" x2="10" y2="20"/>
            <line x1="14" y1="18" x2="14" y2="20"/>
          </svg>
          <h4 className="text-sm font-medium text-slate-700">Timeline view</h4>
          <p className="text-xs text-slate-400 mt-1">Horizontal bar layout of tasks over time</p>
        </div>
      )}
        <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-[11px] text-slate-400">
          <span><kbd className="font-mono text-slate-500">J / K</kbd> select</span>
          <span><kbd className="font-mono text-slate-500">↵</kbd> details</span>
          <span><kbd className="font-mono text-slate-500">X</kbd> complete</span>
          <span><kbd className="font-mono text-slate-500">E</kbd> edit</span>
        </div>
      </div>
    </div>
  )
}
