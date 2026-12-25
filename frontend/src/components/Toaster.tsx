import { createContext, useCallback, useContext, useRef, useState } from 'react'
import type { ReactNode } from 'react'

type Tone = 'success' | 'error' | 'info'
interface Toast { id: number; message: string; tone: Tone }
interface Ctx { notify: (message: string, tone?: Tone) => void }

const ToastContext = createContext<Ctx>({ notify: () => {} })
export const useToast = () => useContext(ToastContext)

const toneStyles: Record<Tone, string> = {
  success: 'border-emerald-200 bg-white text-emerald-700',
  error: 'border-rose-200 bg-white text-rose-700',
  info: 'border-slate-200 bg-white text-slate-700',
}
const dotStyles: Record<Tone, string> = {
  success: 'bg-emerald-500',
  error: 'bg-rose-500',
  info: 'bg-brand-500',
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(1)

  const notify = useCallback((message: string, tone: Tone = 'success') => {
    const id = nextId.current++
    setToasts(prev => [...prev.slice(-3), { id, message, tone }])
    window.setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3200)
  }, [])

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed bottom-20 right-5 z-[80] flex flex-col gap-2 max-w-[min(92vw,360px)] sm:bottom-5">
        {toasts.map(t => (
          <div key={t.id} className={`pointer-events-auto flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium shadow-soft ${toneStyles[t.tone]}`}>
            <span className={`h-2 w-2 shrink-0 rounded-full ${dotStyles[t.tone]}`} />
            <span className="min-w-0 flex-1">{t.message}</span>
            <button onClick={() => setToasts(prev => prev.filter(x => x.id !== t.id))} aria-label="Dismiss notification" className="text-slate-400 hover:text-slate-600">
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
