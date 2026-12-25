import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

type Tone = 'blue' | 'emerald' | 'amber' | 'rose' | 'indigo' | 'slate'

interface Props {
  label: string
  value: number
  icon?: ReactNode
  tone?: Tone
  subtext?: string
  signal?: string
  to?: string
}

const toneStyles: Record<Tone, { dot: string; signal: string }> = {
  blue: { dot: 'bg-brand-500', signal: 'text-brand-700 bg-brand-50' },
  emerald: { dot: 'bg-emerald-500', signal: 'text-emerald-700 bg-emerald-50' },
  amber: { dot: 'bg-amber-500', signal: 'text-amber-700 bg-amber-50' },
  rose: { dot: 'bg-rose-500', signal: 'text-rose-700 bg-rose-50' },
  indigo: { dot: 'bg-indigo-500', signal: 'text-indigo-700 bg-indigo-50' },
  slate: { dot: 'bg-slate-400', signal: 'text-slate-600 bg-slate-100' },
}

export default function StatCard({ label, value, icon, tone = 'slate', subtext, signal, to }: Props) {
  const styles = toneStyles[tone]
  const inner = (
    <div className="tf-panel flex min-h-[240px] flex-col rounded-xl border p-6 shadow-card transition-all duration-150 ease-snappy hover:border-slate-300 hover:-translate-y-0.5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 text-[12px] font-medium text-slate-500">
          <span className={`h-2 w-2 shrink-0 rounded-full ${styles.dot}`} />
          <span className="truncate">{label}</span>
        </div>
        {icon && <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">{icon}</div>}
      </div>
      <div className="my-auto py-4 text-[38px] leading-none font-semibold tracking-tight tabular-nums text-slate-900">{value}</div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] text-slate-400 truncate">{subtext}</span>
        {signal && <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums shrink-0 ${styles.signal}`}>{signal}</span>}
      </div>
    </div>
  )
  return to ? <Link to={to} className="block">{inner}</Link> : inner
}
