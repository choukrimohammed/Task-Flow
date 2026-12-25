import type { ReactNode } from 'react'

interface Props {
  icon?: ReactNode
  title: string
  description: string
  action?: ReactNode
  compact?: boolean
}

export default function EmptyState({ icon, title, description, action, compact }: Props) {
  return (
    <div className={`flex flex-col items-center justify-center text-center ${compact ? 'py-10 px-4' : 'py-16 px-6'}`}>
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-700 dark:bg-slate-800/60">
        {icon ?? <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3.5" y="4.5" width="17" height="15" rx="2" /><path strokeLinecap="round" d="M8 9h8M8 13h5" /></svg>}
      </div>
      <h4 className="mt-4 text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</h4>
      <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-500">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
