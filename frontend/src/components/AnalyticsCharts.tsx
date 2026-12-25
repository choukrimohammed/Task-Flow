import { useState } from 'react'

export type TrendPoint = { day: string; label: string; created: number; completed: number }

function smoothPath(points: [number, number][]) {
  if (points.length === 0) return ''
  if (points.length === 1) return `M ${points[0][0]} ${points[0][1]}`
  let d = `M ${points[0][0]} ${points[0][1]}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[Math.min(points.length - 1, i + 2)]
    const cp1x = p1[0] + (p2[0] - p0[0]) / 6
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`
  }
  return d
}

export function Sparkline({ values, color }: { values: number[]; color: string }) {
  const max = Math.max(1, ...values)
  const pts: [number, number][] = values.map((v, i) => [
    2 + (i / Math.max(1, values.length - 1)) * 56,
    22 - (v / max) * 18,
  ])
  const d = smoothPath(pts)
  return (
    <svg viewBox="0 0 60 24" className="h-6 w-14 overflow-visible" aria-hidden="true">
      <path d={`${d} L 58 24 L 2 24 Z`} fill={color} opacity="0.12" />
      <path d={d} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function TrendChart({ data }: { data: TrendPoint[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const W = 720, H = 220, L = 32, R = 14, T = 16, B = 30
  const plotW = W - L - R, plotH = H - T - B
  const max = Math.max(1, ...data.flatMap(d => [d.created, d.completed]))
  const step = data.length > 1 ? plotW / (data.length - 1) : 0
  const x = (i: number) => L + i * step
  const y = (v: number) => T + (1 - v / max) * plotH
  const createdPts: [number, number][] = data.map((d, i) => [x(i), y(d.created)])
  const donePts: [number, number][] = data.map((d, i) => [x(i), y(d.completed)])
  const createdLine = smoothPath(createdPts)
  const doneLine = smoothPath(donePts)
  const closed = (line: string) => `${line} L ${x(data.length - 1).toFixed(1)} ${T + plotH} L ${x(0).toFixed(1)} ${T + plotH} Z`
  const ticks = [0, 0.5, 1].map(f => Math.round(max * f))

  function onMove(e: React.MouseEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - rect.left) / rect.width) * W
    setHover(Math.max(0, Math.min(data.length - 1, Math.round((px - L) / Math.max(1, step)))))
  }

  const active = hover === null ? null : data[hover]

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none" onMouseMove={onMove} onMouseLeave={() => setHover(null)} role="img" aria-label="Tasks created and completed over time">
        <defs>
          <linearGradient id="tf-grad-created" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" style={{ stopColor: 'rgb(var(--tf-brand-500))', stopOpacity: 0.28 }} />
            <stop offset="100%" style={{ stopColor: 'rgb(var(--tf-brand-500))', stopOpacity: 0 }} />
          </linearGradient>
          <linearGradient id="tf-grad-done" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map((f, i) => (
          <g key={f}>
            <line x1={L} x2={W - R} y1={T + plotH * f} y2={T + plotH * f} style={{ stroke: 'rgb(var(--tf-border))' }} strokeWidth="1" strokeDasharray={i === 2 ? undefined : '3 4'} />
            <text x={L - 8} y={T + plotH * f + 4} textAnchor="end" fontSize="10" style={{ fill: 'rgb(var(--tf-muted))' }}>{ticks[i]}</text>
          </g>
        ))}
        <path d={closed(createdLine)} fill="url(#tf-grad-created)" />
        <path d={closed(doneLine)} fill="url(#tf-grad-done)" />
        <path d={createdLine} fill="none" style={{ stroke: 'rgb(var(--tf-brand-600))' }} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d={doneLine} fill="none" stroke="#10b981" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        {data.map((d, i) => (
          <text key={d.day} x={x(i)} y={H - 8} textAnchor="middle" fontSize="10" style={{ fill: 'rgb(var(--tf-muted))' }}>{d.label}</text>
        ))}
        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={T} y2={T + plotH} style={{ stroke: 'rgb(var(--tf-muted))' }} strokeWidth="1" strokeDasharray="3 3" />
            <circle cx={x(hover)} cy={y(data[hover].created)} r="4.5" style={{ fill: 'rgb(var(--tf-brand-600))', stroke: 'rgb(var(--tf-panel))' }} strokeWidth="2" />
            <circle cx={x(hover)} cy={y(data[hover].completed)} r="4.5" fill="#10b981" style={{ stroke: 'rgb(var(--tf-panel))' }} strokeWidth="2" />
          </g>
        )}
      </svg>
      {active && hover !== null && (
        <div className="pointer-events-none absolute top-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] shadow-lift dark:border-slate-700 dark:bg-slate-900"
          style={{ left: `clamp(0px, ${(x(hover) / W) * 100}%, calc(100% - 132px))` }}>
          <div className="font-semibold text-slate-800 dark:text-slate-100">{active.label} · {active.day}</div>
          <div className="mt-1 flex items-center gap-3 text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-brand-600" />{active.created} created</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-500" />{active.completed} done</span>
          </div>
        </div>
      )}
    </div>
  )
}

export function ActivityHeatmap({ days }: { days: { day: string; count: number }[] }) {
  const weeks: { day: string; count: number }[][] = []
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7))
  const levels = ['bg-slate-100 dark:bg-slate-800', 'bg-brand-100 dark:bg-brand-700/50', 'bg-brand-500/60', 'bg-brand-600']
  const level = (n: number) => n === 0 ? 0 : n === 1 ? 1 : n === 2 ? 2 : 3
  return (
    <div>
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        <div className="flex flex-col justify-between pr-1 text-[9px] text-slate-400 py-0.5">
          <span>Mon</span><span>Wed</span><span>Fri</span>
        </div>
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1.5">
            {Array.from({ length: 7 }, (_, di) => {
              const cell = week[di]
              return <div key={di} title={cell ? `${cell.day}: ${cell.count} task${cell.count === 1 ? '' : 's'} created` : ''}
                className={`h-3.5 w-3.5 rounded-[3px] ${cell ? levels[level(cell.count)] : 'opacity-0'}`} />
            })}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between text-[10px] text-slate-400">
        <span>Tasks created · last {Math.ceil(days.length / 7)} weeks</span>
        <span className="flex items-center gap-1">Less {[0, 1, 2, 3].map(l => <span key={l} className={`h-2.5 w-2.5 rounded-[2px] ${levels[l]}`} />)} More</span>
      </div>
    </div>
  )
}
