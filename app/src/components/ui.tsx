import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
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
  return <div className={`glass-card rounded-2xl ${className}`}>{children}</div>
}

/**
 * Rolls the first number inside a formatted value ("₹4.2L", "12,340", "83%")
 * up from zero, keeping its prefix, suffix, commas and decimals.
 */
export function RollNumber({ value, duration = 900 }: { value: string; duration?: number }) {
  const m = /([\d,]+(?:\.\d+)?)/.exec(value)
  const [shown, setShown] = useState(m ? value.replace(m[1], m[1].replace(/\d/g, '0')) : value)
  useEffect(() => {
    if (!m) { setShown(value); return }
    const raw = m[1]
    const target = parseFloat(raw.replace(/,/g, ''))
    const decimals = raw.includes('.') ? raw.split('.')[1].length : 0
    const commas = raw.includes(',')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !isFinite(target)) { setShown(value); return }
    let raf = 0
    const t0 = performance.now()
    const fmt = (n: number) => {
      const fixed = n.toFixed(decimals)
      if (!commas) return fixed
      const [i, d] = fixed.split('.')
      return Number(i).toLocaleString('en-IN') + (d ? '.' + d : '')
    }
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / duration)
      const e = 1 - Math.pow(1 - p, 4)
      setShown(value.replace(raw, fmt(target * e)))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])
  const parts = /^([^\d-]*)(-?[\d,]+(?:\.\d+)?)(.*)$/.exec(shown)
  if (!parts) return <span className="fig">{shown}</span>
  return (
    <span className="fig">
      {parts[1] && <span className="fig-cur">{parts[1]}</span>}
      {parts[2]}
      {parts[3] && <span className="fig-unit">{parts[3]}</span>}
    </span>
  )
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
    <div className="flex items-end justify-between gap-4 mb-6 flex-wrap pb-4 border-b border-dashed border-slate-300" style={{ animation: 'popUp .5s var(--ease) both' }}>
      <div className="min-w-0">
        <span className="num block text-[11px] uppercase tracking-[0.14em] text-slate-400 mb-2">
          {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}
        </span>
        <h1 className="text-[28px] sm:text-[38px] leading-[1.02] font-semibold tracking-[-0.035em] text-slate-900">
          {title}
          <span className="text-brand-600">.</span>
        </h1>
        {subtitle && <p className="text-sm text-slate-500 mt-2 max-w-2xl">{subtitle}</p>}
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
    'inline-flex items-center gap-1.5 justify-center font-medium rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed'
  const sizes = size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'
  const variants: Record<string, string> = {
    primary: 'ink-btn bg-brand-600 text-white hover:bg-brand-700',
    secondary: 'ink-btn bg-sheet text-slate-800 hover:bg-field',
    danger: 'ink-btn bg-stamp text-white hover:brightness-95',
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
  slate: 'text-slate-500',
  green: 'text-emerald-700',
  red: 'text-stamp',
  amber: 'text-amber-700',
  blue: 'text-brand-600',
  indigo: 'text-brand-700',
  purple: 'text-violet-700'
}

/** A rubber stamp. */
export function Badge({ children, tone = 'slate' }: { children: React.ReactNode; tone?: Tone }) {
  return <span className={`stamp ${toneCls[tone]}`}>{children}</span>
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
      <div className="hero-card rounded-2xl p-4 sm:p-5 transition hover:-translate-y-0.5" style={{ animation: 'popUp .5s var(--ease) both' }}>
        <div className="relative flex items-start justify-between">
          <span className="num inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.12em] text-white/85">
            <span className="w-1.5 h-1.5 rounded-full bg-white" />{label}
          </span>
          {icon && <span className="text-white/80">{icon}</span>}
        </div>
        <p className="relative text-[28px] sm:text-[34px] font-semibold tracking-[-0.04em] mt-4 leading-none"><RollNumber value={value} /></p>
        {hint && <p className="relative num text-[11px] text-white/80 mt-2">{hint}</p>}
      </div>
    )
  }
  const tones: Record<string, string> = {
    default: 'text-slate-900',
    warn: 'text-amber-700',
    danger: 'text-stamp',
    good: 'text-emerald-700'
  }
  const rule: Record<string, string> = { default: 'bg-slate-900', warn: 'bg-amber-500', danger: 'bg-stamp', good: 'bg-emerald-600' }
  return (
    <Card className="relative overflow-hidden p-4 sm:p-5 sheet-hover">
      <span className={`absolute left-0 top-4 bottom-4 w-[3px] rounded-r ${rule[tone]}`} />
      <div className="flex items-start justify-between">
        <p className="num text-[10.5px] uppercase tracking-[0.12em] text-slate-500">{label}</p>
        {icon && <span className="text-slate-300">{icon}</span>}
      </div>
      <p className={`text-[26px] sm:text-[32px] font-semibold tracking-[-0.04em] mt-3 leading-none ${tones[tone]}`}><RollNumber value={value} /></p>
      {hint && <p className="num text-[11px] text-slate-400 mt-2">{hint}</p>}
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
          <tr className="border-b-2 border-slate-900 text-left num text-[10.5px] font-medium text-slate-500 uppercase tracking-[0.12em]">
            {columns.map((c) => (
              <th key={c} className="py-3 px-3 whitespace-nowrap">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-dashed divide-slate-200 [&>tr]:transition-colors [&>tr:hover]:bg-brand-50/60 [&>tr]:[animation:popUp_.45s_var(--ease)_both]">{children}</tbody>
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
  // Rendered into <body>: the animated page wrapper would otherwise become the
  // reference box for position:fixed and push the form off screen on long pages.
  return createPortal(
    <div
      className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-start sm:items-center justify-center z-50 p-3 sm:p-4 overflow-y-auto"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className={`modal-sheet bg-sheet rounded-2xl border ink-shadow-lg w-full ${
          wide ? 'max-w-3xl' : 'max-w-lg'
        } my-4 max-h-[92vh] overflow-y-auto soft-scroll`}
        style={{ animation: 'sheetIn .45s var(--ease) both' }}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-dashed border-slate-300 sticky top-0 bg-sheet/95 backdrop-blur z-10">
          <h3 className="text-lg font-semibold tracking-tight text-slate-900">{title}</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 grid place-items-center rounded-full bg-field text-slate-500 hover:text-slate-900 text-xl leading-none"
          >
            &times;
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>,
    document.body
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
  'w-full rounded-lg bg-sheet border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus-ink'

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
    brand: 'bg-brand-600',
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
    <div className="w-full h-2 rounded-sm overflow-hidden border border-slate-300 bg-[repeating-linear-gradient(90deg,transparent_0_5px,rgba(25,24,18,0.08)_5px_6px)]">
      <div
        className={`h-full ${bar[tone]} transition-[width] duration-1000 ease-out`}
        style={{ width: `${w}%` }}
      />
    </div>
  )
}

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  return (
    <div
      className="rounded-full bg-brand-100 text-brand-800 font-semibold flex items-center justify-center shrink-0 ring-1 ring-slate-900/30"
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
    <div className="inline-flex max-w-full gap-1 mb-4 overflow-x-auto soft-scroll border-b border-slate-300">
      {tabs.map((t) => (
        <button
          key={t}
          onClick={() => onChange(t)}
          className={`relative px-3.5 py-2 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors -mb-px border-b-2 ${
            active === t ? 'border-brand-600 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-900'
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
  return createPortal(
    <div
      className="fixed bottom-4 right-4 z-[60] bg-slate-900 text-white text-sm rounded-lg pl-4 pr-3 py-2.5 ink-shadow-brand flex items-center gap-3 max-w-sm"
      style={{ animation: 'sheetIn .35s var(--ease) both' }}
    >
      <span className="live-dot shrink-0 bg-white" />
      <span>{message}</span>
      <button onClick={onClose} className="text-slate-400 hover:text-white shrink-0">
        &times;
      </button>
    </div>,
    document.body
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
    brand: ['var(--c-accent-2)', 'var(--c-accent)'],
    blue: ['var(--c-accent-2)', 'var(--chart-1)'],
    amber: ['#fcd38a', 'var(--chart-2)']
  }
  const [top, bot] = palette[tone]
  const plot = height - 40

  return (
    <div className="relative min-w-0" style={{ height }}>
      <div className="absolute left-0 right-0 pointer-events-none" style={{ top: 16, bottom: 20 }}>
        {[0, 1, 2, 3].map((k) => (
          <div key={k} className="absolute left-0 right-0 border-t border-dashed border-slate-300" style={{ top: `${k * 33.34}%` }} />
        ))}
      </div>
      <div className="relative flex items-end gap-1.5 sm:gap-2 h-full">
        {data.map((d, i) => (
          <div key={i} className="flex-1 min-w-0 h-full flex flex-col items-center justify-end gap-1 group/bar">
            <span
              className="hidden sm:block num text-[9.5px] text-slate-500 whitespace-nowrap"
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
            <span className="num text-[9.5px] uppercase text-slate-500 truncate w-full text-center">{d.label}</span>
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
  stroke = 'var(--chart-1)'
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
          <path key={i} d={a.d} fill={a.color} stroke="rgb(var(--panel))" strokeWidth={2} />
        ))}
      </g>
      <circle cx={cx} cy={cy} r={r * 0.58} fill="rgb(var(--sheet))" stroke="var(--c-rule-2)" strokeWidth={1} />
    </svg>
  )
}

// ---------------------------------------------------------------------------
// Glass-dashboard pieces: KPI tile with sparkline + delta chip, smooth area
// chart with a hover readout, and a ring gauge. Colours come from the theme.
// ---------------------------------------------------------------------------

function smoothPath(pts: [number, number][]) {
  if (pts.length < 2) return ''
  let d = `M ${pts[0][0]} ${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i === 0 ? i : i - 1]
    const [x1, y1] = pts[i]
    const [x2, y2] = pts[i + 1]
    const [x3, y3] = pts[i + 2 < pts.length ? i + 2 : i + 1]
    const c1x = x1 + (x2 - x0) / 6, c1y = y1 + (y2 - y0) / 6
    const c2x = x2 - (x3 - x1) / 6, c2y = y2 - (y3 - y1) / 6
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`
  }
  return d
}

let gradSeq = 0
function useGradId(prefix: string) {
  const [id] = useState(() => `${prefix}${++gradSeq}`)
  return id
}

export function MiniSpark({ values, color = 'var(--chart-1)', width = 96, height = 34 }: { values: number[]; color?: string; width?: number; height?: number }) {
  const id = useGradId('ms')
  if (values.length < 2) return null
  const max = Math.max(...values), min = Math.min(...values), span = max - min || 1
  const pts = values.map((v, i) => [(i / (values.length - 1)) * width, height - 3 - ((v - min) / span) * (height - 8)] as [number, number])
  const line = smoothPath(pts)
  return (
    <svg width={width} height={height} className="overflow-visible shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.35" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L ${width} ${height} L 0 ${height} Z`} fill={`url(#${id})`} style={{ animation: 'fadeIn 1s .4s both' }} />
      <path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" pathLength={1} style={{ strokeDasharray: 1, strokeDashoffset: 1, animation: 'drawIn 1.1s var(--ease) forwards' }} />
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={3} fill={color} style={{ animation: 'fadeIn .3s 1s both', filter: `drop-shadow(0 0 4px ${color})` }} />
    </svg>
  )
}

export function KpiCard({ label, value, delta, spark, color = 'var(--chart-1)', hint, icon, hero, delay = 0 }: {
  label: string; value: string; delta?: number; spark?: number[]; color?: string; hint?: string; icon?: React.ReactNode; hero?: boolean; delay?: number
}) {
  const up = (delta ?? 0) >= 0
  return (
    <div className={`${hero ? 'hero-card' : 'glass-card sheet-hover'} rounded-2xl p-4 sm:p-5 relative overflow-hidden`} style={{ animation: `glassIn .6s ${delay}ms var(--ease) both` }}>
      <div className="relative flex items-center justify-between gap-2">
        <span className={`inline-flex items-center gap-2 text-[12px] font-medium ${hero ? 'text-white/85' : 'text-slate-500'}`}>
          {icon && <span className={`grid place-items-center w-7 h-7 rounded-lg ${hero ? 'bg-white/15' : 'bg-field text-slate-700'}`}>{icon}</span>}
          {label}
        </span>
        {delta !== undefined && (
          <span className={`num text-[11px] font-semibold px-2 py-0.5 rounded-full ${hero ? 'bg-white/20 text-white' : up ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
            {up ? '▲' : '▼'} {Math.abs(delta)}%
          </span>
        )}
      </div>
      <div className="relative flex items-end justify-between gap-3 mt-4">
        <div className="min-w-0">
          <p className={`text-[26px] sm:text-[30px] font-semibold tracking-[-0.04em] leading-none ${hero ? 'text-white' : 'text-slate-900'}`}><RollNumber value={value} /></p>
          {hint && <p className={`text-[11.5px] mt-2 ${hero ? 'text-white/75' : 'text-slate-400'}`}>{hint}</p>}
        </div>
        {spark && <MiniSpark values={spark} color={hero ? '#ffffff' : color} />}
      </div>
    </div>
  )
}

export function AreaChart({ series, labels, height = 220, format = (n: number) => String(Math.round(n)) }: {
  series: { name: string; values: number[]; color: string }[]
  labels: string[]
  height?: number
  format?: (n: number) => string
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(600)
  const [hover, setHover] = useState<number | null>(null)
  const base = useGradId('ac')
  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    setW(el.clientWidth)
    return () => ro.disconnect()
  }, [])
  const n = labels.length
  const padT = 16, padB = 26, padL = 4, padR = 4
  const max = Math.max(1, ...series.flatMap((s) => s.values)) * 1.08
  const x = (i: number) => padL + (i / Math.max(1, n - 1)) * (w - padL - padR)
  const y = (v: number) => padT + (1 - v / max) * (height - padT - padB)
  const onMove = (e: React.MouseEvent) => {
    const r = wrap.current!.getBoundingClientRect()
    const i = Math.round(((e.clientX - r.left - padL) / (w - padL - padR)) * (n - 1))
    setHover(Math.max(0, Math.min(n - 1, i)))
  }
  return (
    <div ref={wrap} className="relative min-w-0 select-none" style={{ height }} onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
      <svg width={w} height={height} className="block overflow-visible">
        <defs>
          {series.map((s, si) => (
            <linearGradient key={si} id={`${base}-${si}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={s.color} stopOpacity="0.38" />
              <stop offset="1" stopColor={s.color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map((k) => (
          <line key={k} x1={0} x2={w} y1={padT + k * (height - padT - padB)} y2={padT + k * (height - padT - padB)} stroke="var(--c-rule)" strokeDasharray="3 5" />
        ))}
        {series.map((s, si) => {
          const pts = s.values.map((v, i) => [x(i), y(v)] as [number, number])
          const line = smoothPath(pts)
          return (
            <g key={si}>
              <path d={`${line} L ${x(n - 1)} ${height - padB} L ${x(0)} ${height - padB} Z`} fill={`url(#${base}-${si})`} style={{ animation: `fadeIn 1.2s ${0.3 + si * 0.2}s both` }} />
              <path d={line} fill="none" stroke={s.color} strokeWidth={2.4} strokeLinecap="round" pathLength={1}
                style={{ strokeDasharray: 1, strokeDashoffset: 1, animation: `drawIn 1.6s ${si * 0.2}s var(--ease) forwards`, filter: `drop-shadow(0 4px 10px ${s.color})` }} />
            </g>
          )
        })}
        {labels.map((l, i) => (
          <text key={i} x={x(i)} y={height - 6} textAnchor={i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'} className="num" fontSize="10" fill="rgb(var(--slate-400))">{l}</text>
        ))}
        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={padT} y2={height - padB} stroke="var(--c-rule-2)" />
            {series.map((s, si) => <circle key={si} cx={x(hover)} cy={y(s.values[hover])} r={4.5} fill={s.color} stroke="rgb(var(--panel))" strokeWidth={2} />)}
          </g>
        )}
      </svg>
      {hover !== null && (
        <div className="absolute top-0 pointer-events-none glass-card rounded-xl px-3 py-2 text-xs shadow-lg" style={{ left: Math.min(Math.max(x(hover) - 70, 0), w - 150), width: 150 }}>
          <div className="num text-[10px] uppercase tracking-wider text-slate-400 mb-1">{labels[hover]}</div>
          {series.map((s) => (
            <div key={s.name} className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-slate-500"><i className="w-2 h-2 rounded-full" style={{ background: s.color }} />{s.name}</span>
              <b className="num text-slate-900">{format(s.values[hover])}</b>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function Ring({ value, size = 132, stroke = 12, color = 'var(--chart-1)', track = 'var(--c-rule)', children }: {
  value: number; size?: number; stroke?: number; color?: string; track?: string; children?: React.ReactNode
}) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const [v, setV] = useState(0)
  useEffect(() => { const t = requestAnimationFrame(() => setV(Math.max(0, Math.min(100, value)))); return () => cancelAnimationFrame(t) }, [value])
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)} style={{ transition: 'stroke-dashoffset 1.4s var(--ease)', filter: `drop-shadow(0 0 8px ${color})` }} />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">{children}</div>
    </div>
  )
}
