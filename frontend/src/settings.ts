export type Theme = 'light' | 'dark' | 'system'
export type Accent = 'blue' | 'violet' | 'emerald' | 'rose'

export interface WorkspaceSettings {
  displayName: string
  role: string
  theme: Theme
  accent: Accent
  density: 'comfortable' | 'compact'
  sidebarCollapsed: boolean
  sidebarWidth: number
  showNotifications: boolean
}

const STORAGE_KEY = 'taskflow.settings'
export const SETTINGS_EVENT = 'taskflow:settings'

export const defaultSettings: WorkspaceSettings = {
  displayName: 'Alex Morgan',
  role: 'Workspace admin',
  theme: 'light',
  accent: 'blue',
  density: 'comfortable',
  sidebarCollapsed: false,
  sidebarWidth: 218,
  showNotifications: true,
}

const accents: Accent[] = ['blue', 'violet', 'emerald', 'rose']

export function loadSettings(): WorkspaceSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultSettings
    const parsed = JSON.parse(raw) as Partial<WorkspaceSettings>
    return {
      displayName: parsed.displayName || defaultSettings.displayName,
      role: parsed.role || defaultSettings.role,
      theme: parsed.theme === 'dark' || parsed.theme === 'system' ? parsed.theme : 'light',
      accent: accents.includes(parsed.accent as Accent) ? (parsed.accent as Accent) : 'blue',
      density: parsed.density === 'compact' ? 'compact' : 'comfortable',
      sidebarCollapsed: parsed.sidebarCollapsed ?? false,
      sidebarWidth: typeof parsed.sidebarWidth === 'number' ? Math.min(320, Math.max(180, parsed.sidebarWidth)) : defaultSettings.sidebarWidth,
      showNotifications: parsed.showNotifications ?? defaultSettings.showNotifications,
    }
  } catch {
    return defaultSettings
  }
}

export function saveSettings(next: WorkspaceSettings): void {
  applySettings(next)
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)) } catch {}
  window.dispatchEvent(new CustomEvent(SETTINGS_EVENT, { detail: next }))
}

export function applySettings(settings: WorkspaceSettings): void {
  if (typeof document === 'undefined') return
  const systemDark = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-color-scheme: dark)').matches
  const dark = settings.theme === 'dark' || (settings.theme === 'system' && systemDark)
  document.documentElement.classList.toggle('dark', dark)
  document.documentElement.dataset.accent = settings.accent
  document.documentElement.style.setProperty('--tf-sidebar-width', `${settings.sidebarWidth}px`)
}

export function isDarkTheme(settings: WorkspaceSettings): boolean {
  const systemDark = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-color-scheme: dark)').matches
  return settings.theme === 'dark' || (settings.theme === 'system' && systemDark)
}

export function toggleTheme(): void {
  const current = loadSettings()
  saveSettings({ ...current, theme: isDarkTheme(current) ? 'light' : 'dark' })
}
