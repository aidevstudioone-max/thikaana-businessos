import React, { useEffect, useState } from 'react'
import { initials } from '../lib/format'

export {
  currency,
  currencyK,
  num,
  fmtDate,
  fmtDateTime,
  daysUntil,
  pct,
  initials,
  todayISO,
  addDaysISO,
  monthKey,
  monthLabel,
  last12Months
} from '../lib/format'

export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`glass-card rounded-3xl ${className}`}>{children}</div>
}

export function PageHeader({
  title,
  subtitle,
  actions
}: {
  title: string
  subtitle?: string
  actions?: React.ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-4 mb-5 flex-wrap">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500 mt-1 max-w-2xl">{subtitle}</p>}
      </div>
      {actions && <div className="flex gap-2 flex-wrap">{actions}</div>}
    </div>
  )
}

export function Button({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled,
  className = ''
}: {
  children: React.ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  size?: 'sm' | 'md'
  type?: 'button' | 'submit'
  disabled?: boolean
  className?: string
}) {
  const base =
    'inline-flex items-center gap-1.5 justify-center font-medium rounded-full transition active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100'
  const sizes = size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'
  const variants: Record<string, string> = {
    primary: 'bg-slate-900 text-white hover:bg-black shadow-[0_8px_18px_-10px_rgba(15,23,42,0.7)]',
    secondary: 'bg-white text-slate-700 hover:bg-field border border-slate-200/80',
    danger: 'bg-red-600 text-white hover:bg-red-700',
    ghost: 'text-slate-600 hover:bg-field'
  }
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${base} ${sizes} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  )
}

type Tone = 'slate' | 'green' | 'red' | 'amber' | 'blue' | 'indigo' | 'purple'
const toneCls: Record<Tone, string> = {
  slate: 'bg-slate-100 text-slate-700',
  green: 'bg-emerald-100 text-emerald-700',
  red: 'bg-red-100 text-red-700',
  amber: 'bg-amber-100 text-amber-700',
  blue: 'bg-blue-100 text-blue-700',
  indigo: 'bg-brand-100 text-brand-700',
  purple: 'bg-violet-100 text-violet-700'
}

export function Badge({ children, tone = 'slate' }: { children: React.ReactNode; tone?: Tone }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${toneCls[tone]}`}>
      {children}
    </span>
  )
}

const statusTone: Record<string, Tone> = {
  ACTIVE: 'green',
  PAID: 'green',
  RECEIVED: 'green',
  PRESENT: 'green',
  COMPLETED: 'green',
  RESOLVED: 'green',
  SENT: 'green',
  ACCEPTED: 'green',
  CONFIRMED: 'green',
  FULFILLED: 'green',
  APPROVED: 'green',
  DELIVERED: 'green',
  PROCESSED: 'blue',
  WON: 'green',
  PENDING: 'amber',
  PARTIAL: 'amber',
  LATE: 'amber',
  TRIAL: 'amber',
  IN_PROGRESS: 'amber',
  HALF_DAY: 'amber',
  QUEUED: 'amber',
  ORDERED: 'amber',
  IN_TRANSIT: 'amber',
  ON_NOTICE: 'amber',
  DISPATCHED: 'blue',
  DRAFT: 'slate',
  NEW: 'blue',
  CONTACTED: 'blue',
  QUALIFIED: 'indigo',
  PROPOSAL: 'purple',
  NEGOTIATION: 'amber',
  SCHEDULED: 'blue',
  OPEN: 'blue',
  OVERDUE: 'red',
  ABSENT: 'red',
  SUSPENDED: 'red',
  FAILED: 'red',
  DECLINED: 'red',
  REJECTED: 'red',
  CANCELLED: 'slate',
  LOST: 'red',
  DISCONTINUED: 'slate',
  INACTIVE: 'slate',
  EXITED: 'slate',
  ARCHIVED: 'slate',
  DUE: 'amber',
  WEEK_OFF: 'slate',
  HOLIDAY: 'blue',
  LEAVE: 'purple'
}

export function StatusBadge({ status }: { status: string }) {
  return <Badge tone={statusTone[status] ?? 'slate'}>{String(status).replace(/_/g, ' ')}</Badge>
}

export function StatCard({
  label,
  value,
  tone = 'default',
  hint,
  icon,
  hero
}: {
  label: string
  value: string
  tone?: 'default' | 'warn' | 'danger' | 'good'
  hint?: string
  icon?: React.ReactNode
  /** Orange gradient "hero" treatment — use for the headline KPI on a dashboard. */
  hero?: boolean
}) {
  if (hero) {
    return (
      <div className="hero-card rounded-3xl p-4 sm:p-5 transition hover:-translate-y-0.5">
        <div className="relative flex items-start justify-between">
          <span className="inline-flex rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-medium">{label}</span>
          {icon && <span className="text-white/80">{icon}</span>}
        </div>
        <p className="relative text-2xl sm:text-3xl font-semibold tracking-tight mt-3">{value}</p>
        {hint && <p className="relative text-xs text-white/80 mt-1">{hint}</p>}
      </div>
    )
  }
  const tones: Record<string, string> = {
    default: 'text-slate-900',
    warn: 'text-amber-600',
    danger: 'text-red-600',
    good: 'text-emerald-600'
  }
  return (
    <Card className="p-4 sm:p-5 transition hover:-translate-y-0.5">
      <div className="flex items-start justify-between">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        {icon && <span className="text-slate-300">{icon}</span>}
      </div>
      <p className={`text-2xl sm:text-3xl font-semibold tracking-tight mt-2 ${tones[tone]}`}>{value}</p>
      {hint && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
    </Card>
  )
}

export function EmptyState({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="text-center py-14 text-slate-400">
      <p className="text-sm font-medium text-slate-500">{title}</p>
      {subtitle && <p className="text-xs mt-1">{subtitle}</p>}
    </div>
  )
}

export function Table({ columns, children }: { columns: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-left text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            {columns.map((c) => (
              <th key={c} className="py-3 px-3 whitespace-nowrap">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 [&>tr]:transition-colors [&>tr:hover]:bg-field/70">{children}</tbody>
      </table>
    </div>
  )
}

export function Modal({
  title,
  onClose,
  children,
  wide
}: {
  title: string
  onClose: () => void
  children: React.ReactNode
  wide?: boolean
}) {
  return (
    <div
      className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm flex items-start sm:items-center justify-center z-50 p-3 sm:p-4 overflow-y-auto"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className={`bg-white rounded-3xl shadow-[0_30px_80px_-30px_rgba(15,23,42,0.45)] w-full ${
          wide ? 'max-w-3xl' : 'max-w-lg'
        } my-4 max-h-[92vh] overflow-y-auto soft-scroll`}
        style={{ animation: 'popUp .2s ease both' }}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 sticky top-0 bg-white/95 backdrop-blur z-10">
          <h3 className="font-semibold text-slate-900">{title}</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 grid place-items-center rounded-full bg-field text-slate-500 hover:text-slate-900 text-xl leading-none"
          >
            &times;
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

export function Field({
  label,
  children,
  required,
  hint
}: {
  label: string
  children: React.ReactNode
  required?: boolean
  hint?: string
}) {
  return (
    <label className="block mb-3">
      <span className="block text-xs font-medium text-slate-500 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      {children}
      {hint && <span className="block text-[11px] text-slate-400 mt-1">{hint}</span>}
    </label>
  )
}

export const inputCls =
  'w-full rounded-xl bg-field border border-transparent px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:bg-white focus:border-brand-300 focus:ring-4 focus:ring-brand-500/10'

export function Select({
  value,
  onChange,
  children,
  className = ''
}: {
  value: string
  onChange: (v: string) => void
  children: React.ReactNode
  className?: string
}) {
  return (
    <select className={`${inputCls} ${className}`} value={value} onChange={(e) => onChange(e.target.value)}>
      {children}
    </select>
  )
}

export function ProgressBar({
  value,
  tone = 'brand'
}: {
  value: number
  tone?: 'brand' | 'green' | 'amber' | 'red'
}) {
  const bar: Record<string, string> = {
    brand: 'bg-brand-500',
    green: 'bg-emerald-500',
    amber: 'bg-amber-500',
    red: 'bg-red-500'
  }
  const target = Math.max(0, Math.min(100, value))
  const [w, setW] = useState(0)
  useEffect(() => {
    const t = requestAnimationFrame(() => setW(target))
    return () => cancelAnimationFrame(t)
  }, [target])
  return (
    <div className="w-full h-2 bg-field rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full ${bar[tone]} transition-[width] duration-700 ease-out`}
        style={{ width: `${w}%` }}
      />
    </div>
  )
}

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  return (
    <div
      className="rounded-full bg-brand-100 text-brand-700 font-semibold flex items-center justify-center shrink-0"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {initials(name)}
    </div>
  )
}

export function Tabs({
  tabs,
  active,
  onChange
}: {
  tabs: string[]
  active: string
  onChange: (t: string) => void
}) {
  return (
    <div className="glass-card inline-flex max-w-full gap-1 rounded-full p-1.5 mb-4 overflow-x-auto soft-scroll">
      {tabs.map((t) => (
        <button
          key={t}
          onClick={() => onChange(t)}
          className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
            active === t ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900 hover:bg-field'
          }`}
        >
          {t}
        </button>
      ))}
    </div>
  )
}

export function ModuleDisabledNotice({ moduleName }: { moduleName: string }) {
  return (
    <div className="max-w-lg mx-auto mt-20 text-center">
      <div className="text-4xl mb-3">🔒</div>
      <h2 className="text-lg font-semibold text-slate-800">{moduleName} is switched off</h2>
      <p className="text-sm text-slate-500 mt-1">
        The Company Owner can turn this module on from System → Modules.
      </p>
    </div>
  )
}

export function AccessDeniedNotice() {
  return (
    <div className="max-w-lg mx-auto mt-20 text-center">
      <div className="text-4xl mb-3">🚫</div>
      <h2 className="text-lg font-semibold text-slate-800">Access denied</h2>
      <p className="text-sm text-slate-500 mt-1">Your role does not have permission to view this page.</p>
    </div>
  )
}

export function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <div
      className="fixed bottom-4 right-4 z-[60] bg-slate-900 text-white text-sm rounded-full pl-5 pr-3 py-2.5 shadow-[0_16px_32px_-12px_rgba(15,23,42,0.6)] flex items-center gap-3 max-w-sm"
      style={{ animation: 'popUp .2s ease both' }}
    >
      <span>{message}</span>
      <button onClick={onClose} className="text-slate-400 hover:text-white shrink-0">
        &times;
      </button>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Lightweight inline charts (no dependency) for the analytics dashboards.
// ---------------------------------------------------------------------------

export function BarChart({
  data,
  height = 160,
  tone = 'brand',
  format = (n: number) => String(Math.round(n))
}: {
  data: { label: string; value: number }[]
  height?: number
  tone?: 'brand' | 'blue' | 'amber'
  format?: (n: number) => string
}) {
  const max = Math.max(1, ...data.map((d) => d.value))
  const palette: Record<string, [string, string]> = {
    brand: ['#fb8a4c', '#e8461e'],
    blue: ['#60a5fa', '#2563eb'],
    amber: ['#fbbf24', '#d97706']
  }
  const [top, bot] = palette[tone]
  const plot = height - 40

  return (
    <div className="relative min-w-0" style={{ height }}>
      <div className="absolute left-0 right-0 pointer-events-none" style={{ top: 16, bottom: 20 }}>
        {[0, 1, 2, 3].map((k) => (
          <div key={k} className="absolute left-0 right-0 border-t border-slate-200/70" style={{ top: `${k * 33.34}%` }} />
        ))}
      </div>
      <div className="relative flex items-end gap-1.5 sm:gap-2 h-full">
        {data.map((d, i) => (
          <div key={i} className="flex-1 min-w-0 h-full flex flex-col items-center justify-end gap-1 group/bar">
            <span
              className="hidden sm:block text-[10px] text-slate-400 tabular-nums whitespace-nowrap"
              style={{ animation: 'popUp .4s ease both', animationDelay: `${i * 45 + 260}ms` }}
            >
              {format(d.value)}
            </span>
            <div
              className="w-full transition-transform duration-200 group-hover/bar:-translate-y-1"
              style={{ height: `${Math.max(2, (d.value / max) * plot)}px` }}
            >
              <div
                className="bar3d w-full h-full group-hover/bar:brightness-110"
                style={{ ['--c-top' as string]: top, ['--c-bot' as string]: bot, animationDelay: `${i * 45}ms` }}
                title={`${d.label}: ${format(d.value)}`}
              />
            </div>
            <span className="text-[10px] text-slate-500 truncate w-full text-center">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function Sparkline({
  values,
  width = 240,
  height = 56,
  stroke = '#e8461e'
}: {
  values: number[]
  width?: number
  height?: number
  stroke?: string
}) {
  if (values.length < 2) return null
  const max = Math.max(...values)
  const min = Math.min(...values)
  const span = max - min || 1
  const pts = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * width
      const y = height - ((v - min) / span) * (height - 6) - 3
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
  return (
    <svg width={width} height={height} className="overflow-visible">
      <polyline
        points={pts}
        fill="none"
        stroke={stroke}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        style={{ strokeDasharray: 1, strokeDashoffset: 1, animation: 'drawIn 1s ease forwards' }}
      />
    </svg>
  )
}

export function DonutChart({
  segments,
  size = 160
}: {
  segments: { label: string; value: number; color: string }[]
  size?: number
}) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1
  const r = size / 2 - 12
  const cx = size / 2
  const cy = size / 2
  let acc = 0
  const arcs = segments.map((seg) => {
    const frac = seg.value / total
    const start = acc * 2 * Math.PI
    acc += frac
    const end = acc * 2 * Math.PI
    const large = end - start > Math.PI ? 1 : 0
    const x1 = cx + r * Math.sin(start)
    const y1 = cy - r * Math.cos(start)
    const x2 = cx + r * Math.sin(end)
    const y2 = cy - r * Math.cos(end)
    return { d: `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`, color: seg.color }
  })
  return (
    <svg width={size} height={size} className="overflow-visible">
      <g style={{ animation: 'donutSpin .8s cubic-bezier(.22,.85,.25,1) both', transformOrigin: `${cx}px ${cy}px` }}>
        {arcs.map((a, i) => (
          <path key={i} d={a.d} fill={a.color} stroke="white" strokeWidth={2} />
        ))}
      </g>
      <circle cx={cx} cy={cy} r={r * 0.58} fill="white" />
    </svg>
  )
}
