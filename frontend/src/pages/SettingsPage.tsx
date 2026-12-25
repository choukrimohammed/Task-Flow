import { useEffect, useState } from 'react'
import { useConfirm } from '../components/ConfirmDialog'
import { useToast } from '../components/Toaster'
import { defaultSettings, loadSettings, saveSettings, type Accent, type Theme, type WorkspaceSettings } from '../settings'

type Section = 'appearance' | 'workspace' | 'notifications' | 'data'

const sections: { id: Section; label: string; description: string }[] = [
  { id: 'appearance', label: 'Appearance', description: 'Theme, accent, density' },
  { id: 'workspace', label: 'Workspace', description: 'Profile and identity' },
  { id: 'notifications', label: 'Notifications', description: 'Alerts and layout' },
  { id: 'data', label: 'Data & connection', description: 'Export, reset, API' },
]

const accents: { id: Accent; label: string; swatch: string; ring: string }[] = [
  { id: 'blue', label: 'Cobalt', swatch: '#1a60fd', ring: 'ring-brand-600' },
  { id: 'violet', label: 'Violet', swatch: '#7c3aed', ring: 'ring-violet-600' },
  { id: 'emerald', label: 'Emerald', swatch: '#059669', ring: 'ring-emerald-600' },
  { id: 'rose', label: 'Rose', swatch: '#e11d48', ring: 'ring-rose-600' },
]

const themes: { id: Theme; label: string; hint: string }[] = [
  { id: 'light', label: 'Light', hint: 'Bright, clean canvas' },
  { id: 'dark', label: 'Dark', hint: 'Low-glare focus' },
  { id: 'system', label: 'System', hint: 'Follow device setting' },
]

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map(w => w[0]?.toUpperCase() ?? '').join('') || 'TF'
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-brand-500/40 ${checked ? 'bg-brand-600' : 'bg-slate-300 dark:bg-slate-600'}`}>
      <span className={`inline-block h-[18px] w-[18px] transform rounded-full bg-white shadow-sm transition-transform ${checked ? 'translate-x-[22px]' : 'translate-x-[3px]'}`} />
    </button>
  )
}

function ThemePreview({ theme, active }: { theme: Theme; active: boolean }) {
  const dark = theme === 'dark'
  return (
    <div className={`overflow-hidden rounded-lg border transition-all ${active ? 'border-brand-600 ring-2 ring-brand-500/25' : 'border-slate-200 dark:border-slate-700'}`}>
      <div className={`flex h-20 ${dark ? 'bg-[#0b1220]' : 'bg-[#fbfcfe]'}`}>
        <div className="w-6 bg-[#142549] p-1 flex flex-col gap-1">
          <span className="h-1 w-3 rounded-full bg-white/70" />
          <span className="h-1 w-4 rounded-full bg-white/25" />
          <span className="h-1 w-3 rounded-full bg-white/25" />
        </div>
        <div className="flex-1 p-1.5 space-y-1.5">
          <div className={`h-1.5 w-12 rounded-full ${dark ? 'bg-slate-600' : 'bg-slate-300'}`} />
          <div className="grid grid-cols-3 gap-1">
            {[0, 1, 2].map(i => <div key={i} className={`h-5 rounded ${dark ? ['bg-[#162747]', '#123029', '#322719'][i] : ['bg-[#e9effd]', '#eafaee', '#fdf3e5'][i]}`} />)}
          </div>
          <div className={`h-4 rounded ${dark ? 'bg-[#111b2e]' : 'bg-white border border-slate-100'}`} />
        </div>
      </div>
    </div>
  )
}

export default function SettingsPage() {
  const [form, setForm] = useState<WorkspaceSettings>(loadSettings())
  const [section, setSection] = useState<Section>('appearance')
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const { notify } = useToast()
  const { confirm } = useConfirm()

  useEffect(() => { setForm(loadSettings()) }, [])

  function update(patch: Partial<WorkspaceSettings>, message?: string) {
    const next = { ...form, ...patch }
    setForm(next)
    saveSettings(next)
    setSavedAt(new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
    if (message) notify(message, 'success')
  }

  async function handleReset() {
    if (!await confirm('Reset all settings to defaults? Your projects and tasks are not affected.')) return
    saveSettings(defaultSettings)
    setForm(defaultSettings)
    setSavedAt(null)
    notify('Settings reset', 'info')
  }

  function handleExport() {
    const blob = new Blob([JSON.stringify(form, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'taskflow-settings.json'
    a.click()
    URL.revokeObjectURL(url)
    notify('Settings exported', 'success')
  }

  let storageBytes = 0
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k) storageBytes += (k.length + (localStorage.getItem(k)?.length ?? 0)) * 2
    }
  } catch {}
  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-6 items-start max-w-6xl">
      <aside className="tf-panel p-2 lg:sticky lg:top-16">
        <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">Preferences</div>
        <nav className="space-y-1">
          {sections.map(s => (
            <button key={s.id} type="button" onClick={() => setSection(s.id)}
              className={`w-full rounded-lg px-3 py-2.5 text-left transition-colors ${section === s.id ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:hover:bg-slate-800/50'}`}>
              <div className="text-sm font-medium">{s.label}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">{s.description}</div>
            </button>
          ))}
        </nav>
      </aside>

      <div className="space-y-5">
        {section === 'appearance' && (
          <>
            <div className="tf-panel p-6 space-y-5">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Theme</h3>
                <p className="text-sm text-slate-500 mt-0.5">Choose how TaskFlow looks. Changes apply instantly.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {themes.map(t => (
                  <button key={t.id} type="button" onClick={() => update({ theme: t.id }, `Switched to ${t.label.toLowerCase()} theme`)}
                    className={`rounded-xl p-2.5 text-left transition-all ${form.theme === t.id ? 'ring-2 ring-brand-500 bg-brand-50/40' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'}`}>
                    <ThemePreview theme={t.id} active={form.theme === t.id} />
                    <div className="mt-2.5 flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-800">{t.label}</span>
                      {form.theme === t.id && <span className="text-[10px] font-semibold uppercase tracking-wide text-brand-600">Active</span>}
                    </div>
                    <div className="text-[11px] text-slate-400">{t.hint}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="tf-panel p-6 space-y-5">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Accent color</h3>
                <p className="text-sm text-slate-500 mt-0.5">Applied to active navigation, buttons, and charts.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                {accents.map(a => (
                  <button key={a.id} type="button" onClick={() => update({ accent: a.id }, `Accent set to ${a.label}`)}
                    className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 transition-all ${form.accent === a.id ? 'border-brand-600 ring-2 ring-brand-500/20' : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'}`}>
                    <span className="h-5 w-5 rounded-full shadow-sm" style={{ backgroundColor: a.swatch }} />
                    <span className="text-sm font-medium text-slate-700">{a.label}</span>
                    {form.accent === a.id && <svg className="h-4 w-4 text-brand-600" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2"><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 10.5 3.5 3.5 7.5-8" /></svg>}
                  </button>
                ))}
              </div>
            </div>

            <div className="tf-panel p-6 space-y-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">List density</h3>
                <p className="text-sm text-slate-500 mt-0.5">Adjust breathing room across task rows and panels.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(['comfortable', 'compact'] as const).map(d => (
                  <button key={d} type="button" onClick={() => update({ density: d })}
                    className={`rounded-xl border p-4 text-left transition-all ${form.density === d ? 'border-brand-600 ring-2 ring-brand-500/20' : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'}`}>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold capitalize text-slate-800">{d}</span>
                      {form.density === d && <span className="h-2 w-2 rounded-full bg-brand-600" />}
                    </div>
                    <div className={`mt-3 space-y-1.5 ${d === 'compact' ? 'scale-y-90' : ''}`}>
                      {[0, 1, 2].map(i => <div key={i} className={`flex items-center gap-2 rounded-md bg-slate-50 dark:bg-slate-800/60 ${d === 'compact' ? 'py-1 px-2' : 'py-2 px-3'}`}><span className="h-3 w-3 rounded-full bg-brand-500/70" /><span className="h-1.5 flex-1 rounded-full bg-slate-300 dark:bg-slate-600" /></div>)}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-2.5">{d === 'compact' ? 'More rows visible at once' : 'Relaxed spacing by default'}</div>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {section === 'workspace' && (
          <form onSubmit={e => { e.preventDefault(); notify('Workspace profile saved', 'success') }} className="tf-panel p-6 space-y-5">
            <div className="flex items-center gap-4 pb-5 border-b border-slate-100">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-lg font-semibold text-white shadow-soft">{initials(form.displayName)}</div>
              <div>
                <div className="text-base font-semibold text-slate-900">{form.displayName || 'Unnamed'}</div>
                <div className="text-sm text-slate-500">{form.role || 'Member'}</div>
              </div>
              <span className="ml-auto rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">Active</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="settings-name" className="block text-sm font-medium text-slate-700 mb-1.5">Display name</label>
                <input id="settings-name" className="tf-input" value={form.displayName} onChange={e => update({ displayName: e.target.value })} maxLength={60} />
              </div>
              <div>
                <label htmlFor="settings-role" className="block text-sm font-medium text-slate-700 mb-1.5">Role label</label>
                <input id="settings-role" className="tf-input" value={form.role} onChange={e => update({ role: e.target.value })} maxLength={60} />
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 p-4 text-xs text-slate-500">
              Your profile name and initials update in the sidebar and dashboard immediately. Stored locally in this browser.
            </div>
          </form>
        )}

        {section === 'notifications' && (
          <div className="tf-panel p-6 divide-y divide-slate-100">
            <div className="flex items-center justify-between gap-6 pb-5">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Overdue task alerts</h3>
                <p className="text-xs text-slate-500 mt-1">Show the notification bell count and overdue list in the topbar.</p>
              </div>
              <Toggle checked={form.showNotifications} onChange={v => update({ showNotifications: v }, v ? 'Alerts enabled' : 'Alerts muted')} label="Overdue task alerts" />
            </div>
            <div className="flex items-center justify-between gap-6 py-5">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Start with sidebar collapsed</h3>
                <p className="text-xs text-slate-500 mt-1">Open the app with a compact icon-only navigation rail. You can still toggle it anytime.</p>
              </div>
              <Toggle checked={form.sidebarCollapsed} onChange={v => update({ sidebarCollapsed: v })} label="Start with sidebar collapsed" />
            </div>
            <div className="pt-5 flex items-center justify-between gap-4 text-xs text-slate-400">
              <span>Preferences auto-save as you change them.</span>
              {savedAt && <span className="font-medium text-emerald-600">Saved at {savedAt}</span>}
            </div>
          </div>
        )}

        {section === 'data' && (
          <>
            <div className="tf-panel p-6 space-y-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Connection</h3>
                <p className="text-sm text-slate-500 mt-0.5">API endpoint configured via <code className="text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">VITE_API_BASE_URL</code>.</p>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 px-3.5 py-2.5">
                <code className="text-sm font-mono text-slate-700 dark:text-slate-200">{apiBase}</code>
                <span className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Configured</span>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="rounded-lg border border-slate-100 dark:border-slate-700 p-3.5">
                  <div className="text-[11px] text-slate-400">Local preferences</div>
                  <div className="text-lg font-semibold tabular-nums text-slate-800 dark:text-slate-100 mt-1">{(storageBytes / 1024).toFixed(1)} KB</div>
                </div>
                <div className="rounded-lg border border-slate-100 dark:border-slate-700 p-3.5">
                  <div className="text-[11px] text-slate-400">Data source</div>
                  <div className="text-lg font-semibold text-slate-800 dark:text-slate-100 mt-1">SQLite · FastAPI</div>
                </div>
              </div>
            </div>
            <div className="tf-panel p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Manage preferences</h3>
                <p className="text-xs text-slate-500 mt-1">Export a copy of your settings or restore defaults.</p>
              </div>
              <div className="flex items-center gap-2.5">
                <button type="button" onClick={handleExport} className="tf-btn-ghost">Export JSON</button>
                <button type="button" onClick={handleReset} className="inline-flex items-center rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-100 transition-colors dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">Reset defaults</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
