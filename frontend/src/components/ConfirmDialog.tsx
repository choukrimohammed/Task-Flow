import { createContext, useCallback, useContext, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useFocusTrap } from '../hooks/useFocusTrap'

interface Ctx { confirm: (message: string) => Promise<boolean> }
const ConfirmContext = createContext<Ctx>({ confirm: async () => false })
export const useConfirm = () => useContext(ConfirmContext)

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<{ message: string; resolve: (ok: boolean) => void } | null>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  const confirm = useCallback((message: string) => new Promise<boolean>(resolve => setRequest({ message, resolve })), [])
  const close = useCallback((ok: boolean) => { request?.resolve(ok); setRequest(null) }, [request])

  useFocusTrap(dialogRef, request !== null, () => close(false))

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      {request && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-navy-950/40 p-4" onClick={() => close(false)}>
          <div ref={dialogRef} tabIndex={-1} role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-lift" onClick={e => e.stopPropagation()}>
            <h3 id="confirm-title" className="text-sm font-semibold text-slate-900">Confirm action</h3>
            <p className="mt-2 text-xs text-slate-600">{request.message}</p>
            <div className="mt-5 flex justify-end gap-2">
              <button data-autofocus onClick={() => close(false)} className="tf-btn-ghost text-xs py-1.5">Cancel</button>
              <button onClick={() => close(true)} className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-rose-700 transition-colors">Delete</button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  )
}
