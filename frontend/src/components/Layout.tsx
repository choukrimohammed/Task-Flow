import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import type { Task } from '../api/types'
import { DATA_CHANGED_EVENT, QUICK_CAPTURE_EVENT, TOGGLE_THEME_EVENT, openTask } from '../events'
import { useFocusTrap } from '../hooks/useFocusTrap'
import { isDarkTheme, loadSettings, saveSettings, SETTINGS_EVENT, toggleTheme, type WorkspaceSettings } from '../settings'
import { formatDate, isOverdue } from '../utils/format'
import CommandPalette from './CommandPalette'
import QuickCapture from './QuickCapture'
import TaskDetailDrawer from './TaskDetailDrawer'

type IconProps = { className?: string }

function DashboardIcon({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3.75" y="3.75" width="6.5" height="6.5" rx="1.25" /><rect x="13.75" y="3.75" width="6.5" height="6.5" rx="1.25" /><rect x="3.75" y="13.75" width="6.5" height="6.5" rx="1.25" /><rect x="13.75" y="13.75" width="6.5" height="6.5" rx="1.25" /></svg>
}
function ProjectsIcon({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 7.5A1.75 1.75 0 0 1 5.5 5.75h3.38c.46 0 .9.18 1.23.51l.88.88c.33.33.77.51 1.23.51h6.28a1.75 1.75 0 0 1 1.75 1.75v7.85a1.75 1.75 0 0 1-1.75 1.75H5.5a1.75 1.75 0 0 1-1.75-1.75V7.5Z" /></svg>
}
function TasksIcon({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75h11.25M9 12h11.25M9 17.25h11.25M4.5 6.75l.75.75 1.5-1.5M4.5 12l.75.75 1.5-1.5M4.5 17.25l.75.75 1.5-1.5" /></svg>
}
function AnalyticsIcon({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5h15M7.5 16.5v-5.25M12 16.5V6.75M16.5 16.5v-3" /></svg>
}
function SettingsIcon({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 4.5h3l.45 1.8a5.98 5.98 0 0 1 1.56.9l1.77-.57 1.5 2.6-1.32 1.32c.06.3.09.61.09.93 0 .32-.03.63-.09.93l1.32 1.32-1.5 2.6-1.77-.57c-.48.38-1 .68-1.56.9l-.45 1.8h-3l-.45-1.8a5.98 5.98 0 0 1-1.56-.9l-1.77.57-1.5-2.6 1.32-1.32A6.1 6.1 0 0 1 6.45 12c0-.32.03-.63.09-.93L5.22 9.75l1.5-2.6 1.77.57c.48-.38 1-.68 1.56-.9l.45-1.8Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 14.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5Z" /></svg>
}
function MenuIcon({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 7.5h15M4.5 12h15M4.5 16.5h15" /></svg>
}
function CloseIcon({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6 6 18" /></svg>
}
function SearchIcon({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35m1.1-5.4a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" /></svg>
}
function BellIcon({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M14.25 18.75a2.25 2.25 0 0 1-4.5 0m9-1.5H5.25a1.5 1.5 0 0 1-1.2-2.4l1.2-1.6V9.75a6.75 6.75 0 1 1 13.5 0v3.5l1.2 1.6a1.5 1.5 0 0 1-1.2 2.4Z" /></svg>
}
function PanelIcon({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3.75" y="4.5" width="16.5" height="15" rx="2" /><path strokeLinecap="round" d="M9.75 4.5v15" /></svg>
}
function SunIcon({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path strokeLinecap="round" d="M12 2.5v2m0 15v2M2.5 12h2m15 0h2M5.3 5.3l1.4 1.4m10.6 10.6 1.4 1.4m0-13.4-1.4 1.4M6.7 17.3l-1.4 1.4" /></svg>
}
function MoonIcon({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.5A8.5 8.5 0 0 1 9.5 3.75a8.5 8.5 0 1 0 10.75 10.75Z" /></svg>
}

const navItems = [
  { to: '/', label: 'Dashboard', icon: DashboardIcon, end: true, section: 'Workspace', key: 'd' },
  { to: '/projects', label: 'Projects', icon: ProjectsIcon, end: false, section: 'Workspace', key: 'p' },
  { to: '/tasks', label: 'Tasks', icon: TasksIcon, end: false, section: 'Workspace', key: 't' },
  { to: '/analytics', label: 'Analytics', icon: AnalyticsIcon, end: false, section: 'Insights', key: 'a' },
  { to: '/settings', label: 'Settings', icon: SettingsIcon, end: false, section: 'Insights', key: 's' },
]

const pageMeta: Record<string, { title: string; subtitle: string }> = {
  '/': { title: 'Dashboard', subtitle: 'Welcome back! Here is what is happening with your projects.' },
  '/projects': { title: 'Projects', subtitle: 'Manage and track all your projects in one place.' },
  '/tasks': { title: 'Tasks', subtitle: 'Search, filter, and manage tasks across all projects.' },
  '/analytics': { title: 'Analytics', subtitle: 'Insights and progress across your workspace.' },
  '/settings': { title: 'Settings', subtitle: 'Manage your workspace preferences.' },
}

const shortcutRows: [string, string][] = [
  ['Command palette', '⌘ / Ctrl + K'],
  ['Quick capture', 'C'],
  ['Detailed new task', 'N'],
  ['Toggle theme', 'T'],
  ['Collapse sidebar', '['],
  ['Go to page', 'G then D / P / T / A / S'],
  ['List navigation', 'J / K / Enter / X'],
  ['This help', '?'],
  ['Close overlays', 'Esc'],
]

function isTypingTarget(target: EventTarget | null) {
  return target instanceof HTMLInputElement
    || target instanceof HTMLTextAreaElement
    || target instanceof HTMLSelectElement
    || (target instanceof HTMLElement && target.isContentEditable)
}

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => loadSettings().sidebarCollapsed)
  const [sidebarWidth, setSidebarWidth] = useState(() => loadSettings().sidebarWidth)
  const [dragging, setDragging] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [captureOpen, setCaptureOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [settings, setSettings] = useState<WorkspaceSettings>(loadSettings())
  const [alerts, setAlerts] = useState<Task[]>([])
  const shortcutsRef = useRef<HTMLDivElement>(null)
  const chordRef = useRef<number | null>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const meta = pageMeta[location.pathname] ?? (location.pathname.startsWith('/projects/') ? { title: 'Project details', subtitle: 'Track progress and manage tasks for this project.' } : { title: 'TaskFlow', subtitle: 'Projects and tasks, kept simple.' })
  const dark = isDarkTheme(settings)

  useFocusTrap(shortcutsRef, shortcutsOpen, () => setShortcutsOpen(false))

  const toggleSidebar = useCallback(() => {
    setCollapsed(prev => {
      const next = !prev
      saveSettings({ ...loadSettings(), sidebarCollapsed: next })
      return next
    })
  }, [])

  useEffect(() => {
    const update = () => {
      const s = loadSettings()
      setSettings(s)
      setCollapsed(s.sidebarCollapsed)
      setSidebarWidth(s.sidebarWidth)
    }
    window.addEventListener(SETTINGS_EVENT, update)
    return () => window.removeEventListener(SETTINGS_EVENT, update)
  }, [])

  useEffect(() => {
    const toggle = () => toggleTheme()
    window.addEventListener(TOGGLE_THEME_EVENT, toggle)
    return () => window.removeEventListener(TOGGLE_THEME_EVENT, toggle)
  }, [])

  useEffect(() => {
    function onCapture(e: Event) { setPaletteOpen(false); setShortcutsOpen(false); setCaptureOpen(true) }
    window.addEventListener(QUICK_CAPTURE_EVENT, onCapture)
    return () => window.removeEventListener(QUICK_CAPTURE_EVENT, onCapture)
  }, [])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setShortcutsOpen(false)
        setNotificationsOpen(false)
        setProfileOpen(false)
        return
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCaptureOpen(false)
        setShortcutsOpen(false)
        setPaletteOpen(v => !v)
        return
      }
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || isTypingTarget(e.target)) return

      if (chordRef.current && Date.now() - chordRef.current < 1200) {
        chordRef.current = null
        const dest = navItems.find(i => i.key === e.key.toLowerCase())
        if (dest) { e.preventDefault(); setPaletteOpen(false); setShortcutsOpen(false); navigate(dest.to); return }
      }
      const key = e.key.toLowerCase()
      if (e.key === '?') { e.preventDefault(); setPaletteOpen(false); setCaptureOpen(false); setShortcutsOpen(v => !v) }
      else if (key === 'c') { e.preventDefault(); setPaletteOpen(false); setShortcutsOpen(false); setCaptureOpen(true) }
      else if (key === 'n') { e.preventDefault(); navigate('/tasks?new=1') }
      else if (key === 't') { e.preventDefault(); toggleTheme() }
      else if (e.key === '[') { e.preventDefault(); toggleSidebar() }
      else if (key === 'g') { chordRef.current = Date.now() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate, toggleSidebar])

  const loadAlerts = useCallback(() => {
    api.listTasks().then(tasks => setAlerts(tasks.filter(t => isOverdue(t.due_date, t.status)))).catch(() => setAlerts([]))
  }, [])

  useEffect(() => { loadAlerts() }, [loadAlerts, location.pathname])
  useEffect(() => {
    window.addEventListener(DATA_CHANGED_EVENT, loadAlerts)
    return () => window.removeEventListener(DATA_CHANGED_EVENT, loadAlerts)
  }, [loadAlerts])

  useEffect(() => {
    setNotificationsOpen(false)
    setProfileOpen(false)
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    function onPointerDown(e: MouseEvent) {
      if (e.target instanceof Element && !e.target.closest('[data-menu]')) {
        setNotificationsOpen(false)
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [])

  function startResize(e: React.PointerEvent) {
    if (collapsed) return
    e.preventDefault()
    let width = sidebarWidth
    setDragging(true)
    document.documentElement.classList.add('tf-resizing')
    function onMove(ev: PointerEvent) {
      width = Math.min(320, Math.max(180, Math.round(ev.clientX)))
      setSidebarWidth(width)
      document.documentElement.style.setProperty('--tf-sidebar-width', `${width}px`)
    }
    function onUp() {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      document.documentElement.classList.remove('tf-resizing')
      setDragging(false)
      saveSettings({ ...loadSettings(), sidebarWidth: width })
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    const q = search.trim()
    navigate(q ? `/tasks?q=${encodeURIComponent(q)}` : '/tasks')
  }

  const initial = (settings.displayName.trim()[0] || 'A').toUpperCase()
  let lastSection = ''

  return (
    <div className={`min-h-screen bg-surface pb-16 lg:pb-0 ${settings.density === 'compact' ? 'tf-compact' : ''}`}>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onToggleSidebar={toggleSidebar} />
      <QuickCapture open={captureOpen} onClose={() => setCaptureOpen(false)} />
      <TaskDetailDrawer />

      {shortcutsOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-navy-950/40 p-4" onClick={() => setShortcutsOpen(false)}>
          <div ref={shortcutsRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Keyboard shortcuts" className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-lift" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Keyboard shortcuts</h3>
              <button onClick={() => setShortcutsOpen(false)} aria-label="Close shortcuts" className="text-slate-400 hover:text-slate-600"><CloseIcon className="h-4 w-4" /></button>
            </div>
            <dl className="mt-4 divide-y divide-slate-100 text-xs">
              {shortcutRows.map(([label, keys]) => (
                <div key={label} className="flex items-center justify-between py-2.5">
                  <dt className="text-slate-600">{label}</dt>
                  <dd><kbd className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-sans text-[11px] font-medium text-slate-700">{keys}</kbd></dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}

      {mobileOpen && <button aria-label="Close menu" className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden" onClick={() => setMobileOpen(false)} />}

      <aside className={`fixed inset-y-0 left-0 z-40 bg-navy-900 text-white transform transition-[width,transform] duration-200 ease-snappy lg:translate-x-0 ${collapsed ? 'lg:w-[76px]' : 'lg:w-[var(--tf-sidebar-width)]'} ${mobileOpen ? 'translate-x-0 w-[218px]' : '-translate-x-full'}`}>
        {!collapsed && !dragging && <div className="tf-resize-handle hidden lg:block" onPointerDown={startResize} title="Drag to resize sidebar" role="separator" aria-orientation="vertical" aria-label="Resize sidebar" />}
        <div className="flex h-full flex-col">
          <div className={`flex h-12 items-center border-b border-white/[0.07] ${collapsed && !mobileOpen ? 'justify-center px-2' : 'justify-between px-6'}`}>
            <Link to="/" className="flex items-center gap-3" onClick={() => setMobileOpen(false)}>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 shadow-soft">
                <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
              </div>
              {(!collapsed || mobileOpen) && <div><div className="text-lg font-semibold tracking-tight">TaskFlow</div><div className="text-[11px] text-slate-400">Work, organized</div></div>}
            </Link>
            <button className="lg:hidden rounded-md p-2 text-slate-300 hover:bg-white/10" onClick={() => setMobileOpen(false)} aria-label="Close sidebar"><CloseIcon className="h-5 w-5" /></button>
          </div>

          <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto scrollbar-thin">
            {navItems.map(item => {
              const Icon = item.icon
              const showSection = item.section !== lastSection
              lastSection = item.section
              return (
                <div key={item.label}>
                  {showSection && (!collapsed || mobileOpen) && <div className="px-3 pb-1.5 pt-4 first:pt-0 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">{item.section}</div>}
                  <NavLink
                    to={item.to}
                    end={item.end}
                    title={collapsed && !mobileOpen ? item.label : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `relative flex items-center gap-3 rounded-xl text-sm font-medium transition-colors ease-snappy ${collapsed && !mobileOpen ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5'} ${isActive ? 'bg-white/[0.08] text-white' : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'}`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-brand-500" />}
                        <Icon className="h-5 w-5 shrink-0" />
                        {(!collapsed || mobileOpen) && <span>{item.label}</span>}
                      </>
                    )}
                  </NavLink>
                </div>
              )
            })}
          </nav>

          <div className={`p-3 border-t border-white/[0.07] ${collapsed && !mobileOpen ? 'flex justify-center' : ''}`}>
            <Link to="/settings" title={collapsed && !mobileOpen ? settings.displayName : undefined} onClick={() => setMobileOpen(false)} className={`flex items-center gap-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] transition-colors ${collapsed && !mobileOpen ? 'justify-center p-2' : 'px-3 py-3'}`}>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold">{initial}</div>
              {(!collapsed || mobileOpen) && <div className="min-w-0"><div className="text-sm font-medium text-white truncate">{settings.displayName}</div><div className="text-[11px] text-slate-400 truncate">{settings.role}</div></div>}
            </Link>
          </div>
        </div>
      </aside>

      <div className={`transition-[padding] duration-200 ease-snappy ${collapsed ? 'lg:pl-[76px]' : 'lg:pl-[var(--tf-sidebar-width)]'}`}>
        <header className="sticky top-0 z-20 bg-surface border-b border-slate-200/70">
          <div className="flex h-12 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-white border border-slate-200" onClick={() => setMobileOpen(true)} aria-label="Open menu"><MenuIcon className="h-5 w-5" /></button>
            <button onClick={toggleSidebar} className="hidden lg:flex rounded-lg p-2 text-slate-500 hover:bg-white hover:text-slate-900 border border-transparent hover:border-slate-200 transition-colors" aria-label="Toggle sidebar" title="Toggle sidebar ( [ )"><PanelIcon className="h-5 w-5" /></button>
            <div className="min-w-0 flex-1">
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 truncate">{meta.title}</h1>
              <p className="text-sm text-slate-500 truncate hidden sm:block">{meta.subtitle}</p>
            </div>
            <button onClick={() => setCaptureOpen(true)} className="tf-btn-primary hidden sm:inline-flex text-xs py-1.5 px-3" title="Quick capture (C)">
              <span className="text-base leading-none">+</span> Quick capture <kbd className="ml-1 rounded bg-white/20 px-1 text-[10px]">C</kbd>
            </button>
            <button onClick={() => setPaletteOpen(true)} className="hidden md:flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-500 shadow-sm hover:border-slate-300 hover:text-slate-700 transition-colors" aria-label="Open command palette">
              <SearchIcon className="h-4 w-4" />
              <span>Search or jump to...</span>
              <kbd className="ml-2 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">Ctrl K</kbd>
            </button>
            <form onSubmit={handleSearch} className="hidden xl:flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm w-52 focus-within:border-brand-500">
              <SearchIcon className="h-4 w-4 text-slate-400" />
              <input aria-label="Search tasks" className="w-full text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none" placeholder="Filter tasks..." value={search} onChange={e => setSearch(e.target.value)} />
            </form>
            <button onClick={toggleTheme} className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-500 hover:text-slate-700 shadow-sm" aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} title="Toggle theme (T)">
              {dark ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
            </button>
            <div className="relative" data-menu>
              <button className="relative rounded-xl border border-slate-200 bg-white p-2.5 text-slate-500 hover:text-slate-700 shadow-sm" aria-label="Notifications" aria-expanded={notificationsOpen} onClick={() => { setNotificationsOpen(v => !v); setProfileOpen(false) }}>
                <BellIcon className="h-5 w-5" />
                {settings.showNotifications && alerts.length > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand-600 ring-2 ring-white" />}
              </button>
              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-2 shadow-lift z-30">
                  <div className="flex items-center justify-between px-3 py-2">
                    <span className="text-sm font-semibold text-slate-900">Notifications</span>
                    {alerts.length > 0 && <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-600">{alerts.length} overdue</span>}
                  </div>
                  {!settings.showNotifications ? (
                    <div className="px-3 py-4 text-sm text-slate-500">Notifications are disabled in Settings.</div>
                  ) : alerts.length === 0 ? (
                    <div className="px-3 py-4 text-sm text-slate-500">No overdue tasks. You are all caught up.</div>
                  ) : (
                    <ul className="divide-y divide-slate-100 max-h-80 overflow-y-auto scrollbar-thin">
                      {alerts.map(t => (
                        <li key={t.id} className="py-2 px-3">
                          <button onClick={() => { openTask(t.id); setNotificationsOpen(false) }} className="block w-full text-left">
                            <div className="text-sm font-medium text-slate-800 truncate hover:text-brand-600">{t.title}</div>
                            <div className="text-xs text-rose-600">Overdue · Due {formatDate(t.due_date)}</div>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
            <div className="relative hidden sm:block" data-menu>
              <button className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-900 text-sm font-semibold text-white" aria-label="Profile menu" aria-expanded={profileOpen} onClick={() => { setProfileOpen(v => !v); setNotificationsOpen(false) }}>{initial}</button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-lift z-30">
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <div className="text-sm font-semibold text-slate-900 truncate">{settings.displayName}</div>
                    <div className="text-xs text-slate-500 truncate">{settings.role}</div>
                  </div>
                  <Link to="/settings" className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">Settings</Link>
                  <Link to="/analytics" className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">Analytics</Link>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="px-4 sm:px-6 lg:px-8 pt-0 pb-6">
          <Outlet />
        </main>
      </div>

      <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white/95 backdrop-blur dark:border-slate-700 dark:bg-[rgb(var(--tf-panel))] lg:hidden">
        {navItems.map(item => {
          const Icon = item.icon
          return (
            <NavLink key={item.label} to={item.to} end={item.end} className={({ isActive }) => `flex flex-1 flex-col items-center gap-1 py-2 text-[10px] font-medium ${isActive ? 'text-brand-600' : 'text-slate-500'}`}>
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>
    </div>
  )
}
