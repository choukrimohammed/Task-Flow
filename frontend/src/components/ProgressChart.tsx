import type { DashboardStats } from '../api/types'

interface Props {
  stats: DashboardStats
}

export default function ProgressChart({ stats }: Props) {
  const segments = [
    { label: 'Done', value: stats.done_tasks, color: '#10b981' },
    { label: 'In progress', value: stats.in_progress_tasks, color: 'rgb(var(--tf-brand-600))' },
    { label: 'To do', value: stats.todo_tasks, color: '#cbd5e1' },
  ]
  const total = stats.total_tasks
  const radius = 64
  const circumference = 2 * Math.PI * radius
  const pct = total > 0 ? Math.round((stats.done_tasks / total) * 100) : 0
  let offset = 0

  return (
    <div className="tf-panel p-5">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-slate-900">Task progress</h3>
        <p className="text-sm text-slate-500">Breakdown of tasks by status</p>
      </div>
      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div className="relative h-40 w-40 shrink-0">
          <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90" role="img" aria-label={`Task completion ${pct}%`}>
            <circle cx="80" cy="80" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="16" />
            {total > 0 && segments.map(s => {
              const len = (s.value / total) * circumference
              const dashOffset = -offset
              offset += len
              return (
                <circle
                  key={s.label}
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  style={{ stroke: s.color }}
                  strokeWidth="16"
                  strokeDasharray={`${len} ${circumference - len}`}
                  strokeDashoffset={dashOffset}
                />
              )
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-semibold text-slate-900">{pct}%</span>
            <span className="text-xs text-slate-400">completed</span>
          </div>
        </div>
        <div className="w-full space-y-3">
          {segments.map(s => (
            <div key={s.label} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: s.color }} />
                <span className="text-sm text-slate-600">{s.label}</span>
              </div>
              <span className="text-sm font-semibold text-slate-900">{s.value}</span>
            </div>
          ))}
          {stats.overdue_tasks > 0 && (
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="h-3 w-3 rounded-full bg-rose-500" />
                <span className="text-sm text-slate-600">Overdue</span>
              </div>
              <span className="text-sm font-semibold text-rose-600">{stats.overdue_tasks}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
