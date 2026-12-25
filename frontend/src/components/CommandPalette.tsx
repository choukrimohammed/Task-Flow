import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import type { Project, Task } from '../api/types'
import { openTask, requestQuickCapture, requestThemeToggle } from '../events'
import { useFocusTrap } from '../hooks/useFocusTrap'
import { isDarkTheme, loadSettings } from '../settings'

interface Props {
  open: boolean
  onClose: () => void
  onToggleSidebar: () => void
}

interface Item {
  id: string
  group: string
  label: string
  hint?: string
  keywords?: string
  action: () => void
}

export default function CommandPalette({ open, onClose, onToggleSidebar }: Props) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [projects, setProjects] = useState<Project[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const inputRef = useRef<HTMLInputElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useFocusTrap(dialogRef, open, onClose)

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActive(0)
    Promise.all([api.listProjects().catch(() => []), api.listTasks().catch(() => [])])
      .then(([p, t]) => { setProjects(p); setTasks(t) })
  }, [open])

  const items = useMemo<Item[]>(() => {
    const go = (path: string) => () => { navigate(path); onClose() }
    const base: Item[] = [
      { id: 'nav-dashboard', group: 'Navigate', label: 'Dashboard', hint: 'G then D', keywords: 'home overview', action: go('/') },
      { id: 'nav-projects', group: 'Navigate', label: 'Projects', keywords: 'workspaces', action: go('/projects') },
      { id: 'nav-tasks', group: 'Navigate', label: 'Tasks', keywords: 'all issues', action: go('/tasks') },
      { id: 'nav-analytics', group: 'Navigate', label: 'Analytics', keywords: 'reports insights', action: go('/analytics') },
      { id: 'nav-settings', group: 'Navigate', label: 'Settings', keywords: 'preferences profile', action: go('/settings') },
      { id: 'act-quick-capture', group: 'Actions', label: 'Quick capture task', hint: 'C', keywords: 'add new task quick capture', action: () => { requestQuickCapture(); onClose() } },
      { id: 'act-new-task', group: 'Actions', label: 'Create a detailed task', hint: 'N', keywords: 'add new task form', action: go('/tasks?new=1') },
      { id: 'act-new-project', group: 'Actions', label: 'Create a new project', keywords: 'add new project', action: go('/projects?new=1') },
      { id: 'act-theme', group: 'Actions', label: isDarkTheme(loadSettings()) ? 'Switch to light theme' : 'Switch to dark theme', hint: 'T', keywords: 'appearance dark light mode', action: () => { requestThemeToggle(); onClose() } },
      { id: 'act-sidebar', group: 'Actions', label: 'Toggle sidebar', hint: '[', keywords: 'collapse expand menu', action: () => { onToggleSidebar(); onClose() } },
    ]
    const projectItems: Item[] = projects.map(p => ({
      id: `project-${p.id}`,
      group: 'Projects',
      label: p.name,
      hint: `#${p.id}`,
      keywords: p.description ?? '',
      action: go(`/projects/${p.id}`),
    }))
    const taskItems: Item[] = tasks.slice(0, 30).map(t => ({
      id: `task-${t.id}`,
      group: 'Tasks',
      label: t.title,
      hint: t.status.replace('_', ' '),
      keywords: `${t.priority} ${t.status} ${projects.find(p => p.id === t.project_id)?.name ?? ''}`,
      action: () => { openTask(t.id); onClose() },
    }))
    return [...base, ...projectItems, ...taskItems]
  }, [projects, tasks, navigate, onClose, onToggleSidebar])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items.slice(0, 10)
    return items.filter(i => `${i.label} ${i.group} ${i.keywords ?? ''} ${i.hint ?? ''}`.toLowerCase().includes(q)).slice(0, 16)
  }, [items, query])

  useEffect(() => { setActive(0) }, [query])

  useEffect(() => {
    if (!open) return
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(a => Math.min(a + 1, filtered.length - 1)) }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => Math.max(a - 1, 0)) }
      else if (e.key === 'Enter' && filtered[active]) { e.preventDefault(); filtered[active].action() }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, filtered, active, onClose])

  if (!open) return null

  let lastGroup = ''
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Command palette">
      <button aria-label="Close command palette" className="fixed inset-0 bg-slate-900/45 backdrop-blur-[2px]" onClick={onClose} />
      <div ref={dialogRef} tabIndex={-1} className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lift">
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5">
          <svg className="h-5 w-5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35m1.1-5.4a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />
          </svg>
          <input ref={inputRef} data-autofocus className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none" placeholder="Type a command, project, or task..." value={query} onChange={e => setQuery(e.target.value)} />
          <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">ESC</kbd>
        </div>
        <div className="max-h-[55vh] overflow-y-auto scrollbar-thin p-2">
          {filtered.length === 0 ? (
            <div className="px-3 py-8 text-center text-sm text-slate-500">No matches for &ldquo;{query}&rdquo;</div>
          ) : (
            filtered.map((item, idx) => {
              const showGroup = item.group !== lastGroup
              lastGroup = item.group
              return (
                <div key={item.id}>
                  {showGroup && <div className="px-3 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400 first:pt-1">{item.group}</div>}
                  <button
                    onMouseEnter={() => setActive(idx)}
                    onClick={item.action}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${idx === active ? 'bg-brand-50 text-brand-700' : 'text-slate-700 hover:bg-slate-50'}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${idx === active ? 'bg-brand-600' : 'bg-slate-300'}`} />
                    <span className="flex-1 truncate font-medium">{item.label}</span>
                    {item.hint && <span className="text-[11px] text-slate-400 capitalize">{item.hint}</span>}
                  </button>
                </div>
              )
            })
          )}
        </div>
        <div className="flex items-center gap-4 border-t border-slate-100 bg-slate-50/70 px-4 py-2 text-[11px] text-slate-500">
          <span><kbd className="font-mono">↑↓</kbd> navigate</span>
          <span><kbd className="font-mono">↵</kbd> select</span>
          <span><kbd className="font-mono">esc</kbd> close</span>
        </div>
      </div>
    </div>
  )
}
