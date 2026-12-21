import React, { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Boxes,
  Briefcase,
  Calculator,
  Crown,
  Eye,
  EyeOff,
  ShieldCheck,
  UserRound,
  Users
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { applyTheme, readPrefs } from '../lib/uiprefs'

const DEMO_USERS = [
  { label: 'Super Admin (Thikaana)', user: 'superadmin', pass: 'super123', hint: 'Platform / SaaS console', icon: Crown },
  { label: 'Company Owner', user: 'owner', pass: 'owner123', hint: 'Full business access', icon: ShieldCheck },
  { label: 'Manager', user: 'manager', pass: 'manager123', hint: 'Inventory · sales · purchasing', icon: Boxes },
  { label: 'HR', user: 'hr', pass: 'hr123', hint: 'Employees · attendance · payroll', icon: Users },
  { label: 'Accountant', user: 'accountant', pass: 'account123', hint: 'Billing · accounting · GST', icon: Calculator },
  { label: 'Sales Executive', user: 'sales', pass: 'sales123', hint: 'Leads · quotes · orders', icon: Briefcase },
  { label: 'Employee', user: 'employee', pass: 'employee123', hint: 'Self-service portal', icon: UserRound }
]

// Each module flips the departures board and suggests the role that shows it best.
const MODULES = [
  { id: 'Inventory', rows: ['INVENTORY', '500 SKUS', '4 WAREHOUSES'], blurb: 'Every product, batch and serial number with live stock and reorder alerts.', user: 'manager' },
  { id: 'Billing', rows: ['GST BILLING', '12 MONTHS', 'QUOTE→INVOICE'], blurb: 'Quotations, sales orders and GST invoices — then receipts and what is still due.', user: 'accountant' },
  { id: 'GST', rows: ['GST RETURNS', '3 READY', 'GSTR-1 · 3B'], blurb: 'Output tax, input credit and return summaries built straight from your books.', user: 'accountant' },
  { id: 'Accounting', rows: ['ACCOUNTS', '100% AUTO', 'P&L · BALANCE'], blurb: 'Every sale, purchase, expense and payroll run posts to the ledger by itself.', user: 'accountant' },
  { id: 'HR', rows: ['PAYROLL', '50 PEOPLE', 'PF · ESI · TDS'], blurb: 'Attendance, leave approvals and monthly payroll with statutory deductions.', user: 'hr' },
  { id: 'CRM', rows: ['CRM PIPELINE', '64 LEADS', 'NEW → WON'], blurb: 'Follow every lead from first call to won deal, with follow-ups and history.', user: 'sales' }
]

const W = 13 // board width in characters
const CHARS = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789%&·→-+.,/'

/** One split-flap character. Riffles through a few letters before settling. */
function Flap({ ch, delay }: { ch: string; delay: number }) {
  const [cur, setCur] = useState(ch)
  const [prev, setPrev] = useState(ch)
  const [tick, setTick] = useState(0)
  const curRef = useRef(ch)
  useEffect(() => {
    if (ch === curRef.current) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still) { setPrev(ch); setCur(ch); curRef.current = ch; return }
    const steps = 3 + Math.floor(Math.random() * 4)
    const seq = Array.from({ length: steps }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).concat(ch)
    const timers: number[] = []
    seq.forEach((c, i) => {
      timers.push(window.setTimeout(() => {
        setPrev(curRef.current)
        curRef.current = c
        setCur(c)
        setTick((t) => t + 1)
      }, delay + i * 75))
    })
    return () => timers.forEach(clearTimeout)
  }, [ch, delay])
  return (
    <span className="flap">
      <span className="t"><i>{cur}</i></span>
      <span className="b"><i>{prev}</i></span>
      <span key={`a${tick}`} className="ft"><i>{prev}</i></span>
      <span key={`b${tick}`} className="fb"><i>{cur}</i></span>
    </span>
  )
}

function Board({ rows }: { rows: string[] }) {
  return (
    <div className="rounded-xl bg-[#121220] p-3 sm:p-4 border border-slate-900 shadow-[5px_5px_0_#3137dc]">
      <div className="flex items-center justify-between mb-2.5 num text-[10px] tracking-[0.16em] text-[#9aa6ff]">
        <span>TODAY · {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }).toUpperCase()}</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-[#9aa6ff] animate-pulse" />LIVE</span>
      </div>
      {rows.map((r, ri) => (
        <div key={ri} className={`flex text-[17px] sm:text-[22px] lg:text-[24px] ${ri ? 'mt-1.5' : ''} ${ri === 1 ? 'text-[#ffd36b]' : ''}`}>
          {r.padEnd(W).slice(0, W).split('').map((c, ci) => <Flap key={ci} ch={c} delay={ri * 140 + ci * 35} />)}
        </div>
      ))}
    </div>
  )
}

const RECEIPT = [
  ['Steel sink 24×18', '2', '7,980'],
  ['Basin mixer, chrome', '4', '6,360'],
  ['PVC pipe 1" (10 ft)', '20', '3,400']
]

function Receipt({ run }: { run: number }) {
  return (
    <div className="relative h-[300px] sm:h-[320px] overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-3 rounded-full bg-slate-900 z-10" />
      <div key={run} className="relative mx-3 bg-sheet border-x border-slate-300 px-4 pt-6 pb-8 shadow-[0_18px_30px_-20px_rgba(25,24,18,0.5)]" style={{ animation: 'printOut 1.6s steps(14) both' }}>
        <div className="num text-[10px] tracking-[0.14em] text-slate-400 text-center">TAX INVOICE · INV-2412</div>
        <div className="text-center font-semibold text-sm mt-1">Sharma Hardware &amp; Sanitary</div>
        <div className="num text-[10px] text-slate-400 text-center">GSTIN 19AAKFS2231C1ZQ</div>
        <div className="my-3 border-t border-dashed border-slate-300" />
        {RECEIPT.map(([n, q, a]) => (
          <div key={n} className="num flex justify-between text-[11px] py-0.5 gap-2">
            <span className="truncate">{n} ×{q}</span><span>{a}</span>
          </div>
        ))}
        <div className="my-2 border-t border-dashed border-slate-300" />
        <div className="num flex justify-between text-[11px] text-slate-500"><span>CGST 9%</span><span>1,594</span></div>
        <div className="num flex justify-between text-[11px] text-slate-500"><span>SGST 9%</span><span>1,594</span></div>
        <div className="num flex justify-between text-[15px] font-semibold mt-2"><span>TOTAL</span><span>₹20,928</span></div>
        <span className="stamp text-stamp absolute right-5 top-[118px] text-[22px] px-3 py-0.5 border-[2.5px] bg-sheet/40" style={{ ['--rot' as string]: '-12deg', animationDelay: '1.9s' }}>PAID</span>
        <div className="absolute left-0 right-0 -bottom-[7px] h-2 bg-[radial-gradient(circle_at_5px_0,transparent_5px,#fffdf8_5.5px)] bg-[length:10px_8px]" />
      </div>
    </div>
  )
}

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [mi, setMi] = useState(0)
  const [pinned, setPinned] = useState(false)
  const [run, setRun] = useState(0)
  const mod = MODULES[mi]
  const modUser = DEMO_USERS.find((d) => d.user === mod.user)!

  // The sign-in page is always the paper ledger; the app inside follows the user's theme.
  useEffect(() => {
    applyTheme('ledger')
    return () => applyTheme(readPrefs().theme)
  }, [])
  useEffect(() => {
    if (pinned) return
    const id = setInterval(() => setMi((i) => (i + 1) % MODULES.length), 5200)
    return () => clearInterval(id)
  }, [pinned])
  useEffect(() => {
    const id = setInterval(() => setRun((r) => r + 1), 9000)
    return () => clearInterval(id)
  }, [])

  if (user) return <Navigate to="/" replace />

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const res = login(identifier, password)
    if (!res.ok) setError(res.error ?? 'Login failed')
    else navigate('/')
  }

  const fillDemo = (u: string, p: string) => {
    setIdentifier(u)
    setPassword(p)
    setError('')
  }

  const field =
    'w-full rounded-lg bg-sheet border border-slate-300 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-slate-900 focus:shadow-[3px_3px_0_#3137dc]'

  return (
    <div className="theme-ledger min-h-screen paper-grid text-slate-900">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
        <header className="flex items-center justify-between gap-3 mb-8 sm:mb-12" style={{ animation: 'popUp .5s var(--ease) both' }}>
          <div className="flex items-center gap-2.5">
            <span className="grid place-items-center w-9 h-9 rounded-lg bg-brand-600 text-white font-bold text-sm border border-slate-900 shadow-[2px_2px_0_#191812] num">T/</span>
            <span className="leading-tight">
              <span className="block font-semibold tracking-[-0.02em]">BusinessOS</span>
              <span className="num block text-[10px] uppercase tracking-[0.14em] text-slate-400">by Thikaana</span>
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-1 border-b border-slate-300">
            {MODULES.map((m, i) => (
              <button
                key={m.id}
                type="button"
                onClick={() => { setMi(i); setPinned(true) }}
                aria-pressed={i === mi}
                className={`px-3 py-2 text-[13px] font-medium -mb-px border-b-2 transition-colors ${i === mi ? 'border-brand-600 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
              >
                {m.id}
              </button>
            ))}
          </nav>
          <span className="glass-card rounded-lg flex items-center gap-2 px-3 py-2 num text-[11px] text-slate-600">
            <span className="live-dot" /> Demo workspace
          </span>
        </header>

        <div className="grid lg:grid-cols-[1.25fr_1fr] gap-8 lg:gap-12 items-start">
          {/* Left: the pitch */}
          <section className="order-2 lg:order-1 min-w-0">
            <p className="num text-[11px] uppercase tracking-[0.16em] text-slate-500 mb-4" style={{ animation: 'popUp .6s .05s var(--ease) both' }}>
              Inventory · GST billing · Accounts · Payroll · CRM
            </p>
            <h1 className="text-[40px] sm:text-[58px] lg:text-[68px] leading-[0.95] font-semibold tracking-[-0.05em]" style={{ animation: 'popUp .8s .1s var(--ease) both' }}>
              Your whole business,
              <br />
              in <span className="relative inline-block">
                one ledger
                <svg className="absolute left-0 -bottom-2 w-full" height="12" viewBox="0 0 300 12" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M2 8 C 80 2, 160 12, 298 4" fill="none" stroke="#3137dc" strokeWidth="4" strokeLinecap="round" pathLength={1} style={{ strokeDasharray: 1, strokeDashoffset: 1, animation: 'drawIn .9s .7s var(--ease) forwards' }} />
                </svg>
              </span>
              <span className="text-brand-600">.</span>
            </h1>
            <p className="mt-6 text-slate-600 max-w-[52ch] leading-relaxed" style={{ animation: 'popUp .8s .2s var(--ease) both' }}>
              Stock, invoices, GST returns, books, payroll and leads — posted once, reconciled everywhere. Pick a module above, or just watch the board.
            </p>

            <div className="mt-8 grid sm:grid-cols-[1.35fr_1fr] gap-5 items-start" style={{ animation: 'popUp .8s .3s var(--ease) both' }}>
              <div className="min-w-0">
                <Board rows={mod.rows} />
                <div key={mod.id} className="mt-4" style={{ animation: 'popUp .4s var(--ease) both' }}>
                  <p className="text-sm text-slate-600">{mod.blurb}</p>
                  <button
                    type="button"
                    onClick={() => fillDemo(modUser.user, modUser.pass)}
                    className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-900 group"
                  >
                    Try it as {modUser.label}
                    <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
              <Receipt run={run} />
            </div>
          </section>

          {/* Right: sign in */}
          <section className="order-1 lg:order-2 flex flex-col gap-5" style={{ animation: 'sheetIn .7s .15s var(--ease) both' }}>
            <div className="bg-sheet rounded-2xl border border-slate-900 shadow-[6px_6px_0_#191812] p-6 sm:p-7">
              <div className="flex items-baseline justify-between">
                <h2 className="text-2xl font-semibold tracking-[-0.03em]">Sign in</h2>
                <span className="num text-[10.5px] uppercase tracking-[0.14em] text-slate-400">Form 01</span>
              </div>
              <p className="text-sm text-slate-500 mt-1 mb-5">Use your username, email or mobile.</p>
              <form onSubmit={submit} className="space-y-4">
                <label className="block">
                  <span className="num block text-[10.5px] uppercase tracking-[0.12em] text-slate-500 mb-1.5">Username / Email / Mobile</span>
                  <input className={field} value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="owner" autoFocus autoComplete="username" />
                </label>
                <label className="block">
                  <span className="num block text-[10.5px] uppercase tracking-[0.12em] text-slate-500 mb-1.5">Password</span>
                  <div className="relative">
                    <input
                      className={`${field} pr-11`}
                      type={showPass ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-800"
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                    >
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </label>
                {error && <p className="stamp text-stamp text-[11px]" style={{ ['--rot' as string]: '-1.5deg' }}>{error}</p>}
                <button type="submit" className="ink-btn group w-full inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3 text-sm">
                  Open the books
                  <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                </button>
              </form>
            </div>

            <div className="glass-card rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-sm font-semibold">Demo accounts</h3>
                <span className="stamp text-brand-600" style={{ ['--rot' as string]: '3deg' }}>{DEMO_USERS.length} roles</span>
              </div>
              <p className="text-xs text-slate-500 mb-3">No live database — everything lives in this browser and can be reset. Tap a role to fill it in.</p>
              <div className="divide-y divide-dashed divide-slate-300">
                {DEMO_USERS.map(({ icon: Icon, ...d }, i) => {
                  const active = identifier === d.user
                  return (
                    <button
                      key={d.user}
                      type="button"
                      onClick={() => fillDemo(d.user, d.pass)}
                      className={`w-full flex items-center gap-3 py-2.5 px-2 -mx-2 rounded-md text-left transition ${active ? 'bg-brand-50' : 'hover:bg-field'}`}
                      style={{ animation: `popUp .4s ${0.35 + i * 0.05}s var(--ease) both` }}
                    >
                      <span className={`grid place-items-center w-8 h-8 shrink-0 rounded-md border transition-colors ${active ? 'bg-brand-600 text-white border-slate-900 shadow-[2px_2px_0_#191812]' : 'bg-sheet text-slate-600 border-slate-300'}`}>
                        <Icon size={15} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-slate-800 truncate">{d.label}</span>
                        <span className="block text-[11px] text-slate-400 truncate">{d.hint}</span>
                      </span>
                      <span className="num text-[11px] text-slate-500">{d.user}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
