import React, { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BarChart3,
  Boxes,
  Briefcase,
  Calculator,
  Crown,
  Eye,
  EyeOff,
  Layers,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const DEMO_USERS = [
  { label: 'Super Admin (Thikaana)', user: 'superadmin', pass: 'super123', hint: 'Platform / SaaS console', icon: Crown },
  { label: 'Company Owner', user: 'owner', pass: 'owner123', hint: 'Full business access', icon: ShieldCheck },
  { label: 'Manager', user: 'manager', pass: 'manager123', hint: 'Inventory · sales · purchasing', icon: Boxes },
  { label: 'HR', user: 'hr', pass: 'hr123', hint: 'Employees · attendance · payroll', icon: Users },
  { label: 'Accountant', user: 'accountant', pass: 'account123', hint: 'Billing · accounting · GST', icon: Calculator },
  { label: 'Sales Executive', user: 'sales', pass: 'sales123', hint: 'Leads · quotes · orders', icon: Briefcase },
  { label: 'Employee', user: 'employee', pass: 'employee123', hint: 'Self-service portal', icon: UserRound }
]

// Module tabs in the top bar: each one swaps the hero card and suggests the demo role that shows it best.
const TOP_TABS = [
  {
    id: 'Inventory',
    stat: '500',
    unit: 'SKUs across 4 warehouses',
    progress: 72,
    from: 'Stock · batches · serials',
    to: 'Low-stock alerts',
    blurb: 'Track every product, batch and serial number with live stock levels and reorder alerts.',
    user: 'manager'
  },
  {
    id: 'Billing',
    stat: '12',
    unit: 'months of GST invoices',
    progress: 64,
    from: 'Quote → Order → Challan',
    to: 'Invoice → Receipt',
    blurb: 'Raise quotations, sales orders and GST invoices, then track receipts and what is still due.',
    user: 'accountant'
  },
  {
    id: 'GST',
    stat: '3',
    unit: 'returns ready to file',
    progress: 81,
    from: 'GSTR-1 · GSTR-3B',
    to: 'Input credit',
    blurb: 'Output tax, input credit and return summaries are built straight from your sales and purchases.',
    user: 'accountant'
  },
  {
    id: 'Accounting',
    stat: '100%',
    unit: 'double-entry, automatic',
    progress: 90,
    from: 'Journal → Ledger',
    to: 'P&L · Balance sheet',
    blurb: 'Every sale, purchase, expense and payroll run posts to the books — no separate data entry.',
    user: 'accountant'
  },
  {
    id: 'HR',
    stat: '50',
    unit: 'employees · 8 departments',
    progress: 58,
    from: 'Attendance · Leave',
    to: 'Payroll · Payslips',
    blurb: 'Attendance, leave approvals and monthly payroll with PF, ESI and TDS in one place.',
    user: 'hr'
  },
  {
    id: 'CRM',
    stat: '64',
    unit: 'leads in the pipeline',
    progress: 46,
    from: 'New → Qualified',
    to: 'Proposal → Won',
    blurb: 'Follow every lead from first contact to won deal, with follow-ups and conversation history.',
    user: 'sales'
  }
]

const HIGHLIGHTS = [
  { icon: ReceiptText, title: 'GST billing', body: 'Invoices, returns and filing in one flow.' },
  { icon: Layers, title: 'Module graph', body: 'Switch modules on — dependencies follow.' },
  { icon: BarChart3, title: 'Live analytics', body: 'Sales, stock and payroll at a glance.' }
]

// Soft, layered card used across the login screen (the "glass-card" look).
const card = 'bg-white/90 backdrop-blur rounded-3xl border border-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_32px_-12px_rgba(15,23,42,0.12)]'
const field =
  'w-full rounded-2xl bg-[#f4f4f6] border border-transparent px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:bg-white focus:border-[#ff6a3d]/50 focus:ring-4 focus:ring-[#ff6a3d]/10'

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [tabId, setTabId] = useState(TOP_TABS[0].id)
  const tab = TOP_TABS.find((t) => t.id === tabId) ?? TOP_TABS[0]
  const tabUser = DEMO_USERS.find((d) => d.user === tab.user)!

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

  return (
    <div className="min-h-screen bg-[#e9e9ec] p-3 sm:p-5 lg:p-8 flex items-start lg:items-center justify-center">
      <div className="w-full max-w-6xl rounded-[28px] bg-[#f5f5f7] p-4 sm:p-6 lg:p-7 shadow-[0_30px_80px_-40px_rgba(15,23,42,0.35)]">
        {/* Top bar: brand pill · section pills · status pill */}
        <header className="flex items-center justify-between gap-3 mb-6 sm:mb-8">
          <div className={`${card} flex items-center gap-2.5 pl-1.5 pr-4 py-1.5 rounded-full`}>
            <span className="grid place-items-center w-8 h-8 rounded-full bg-gradient-to-br from-[#ff8a4c] to-[#e8461e] text-white font-bold text-sm shadow-[0_4px_12px_-2px_rgba(232,70,30,0.5)]">
              T
            </span>
            <span className="text-sm font-semibold text-slate-900 tracking-tight">BusinessOS</span>
          </div>
          <nav className={`${card} hidden md:flex items-center gap-1 p-1.5 rounded-full`}>
            {TOP_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTabId(t.id)}
                aria-pressed={t.id === tabId}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  t.id === tabId ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900 hover:bg-[#f4f4f6]'
                }`}
              >
                {t.id}
              </button>
            ))}
          </nav>
          <div className={`${card} flex items-center gap-2 px-4 py-2 rounded-full`}>
            <span className="relative flex w-2 h-2">
              <span className="absolute inline-flex w-full h-full rounded-full bg-emerald-400 opacity-60 animate-ping" />
              <span className="relative inline-flex w-2 h-2 rounded-full bg-emerald-500" />
            </span>
            <span className="text-xs font-medium text-slate-600">Demo workspace</span>
          </div>
        </header>

        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">Welcome back</h1>
          <p className="text-sm text-slate-500 mt-1">
            Sign in to run inventory, billing, GST, accounting, HR, payroll and CRM from one place.
          </p>
        </div>

        <div className="grid lg:grid-cols-[1.35fr_1fr] gap-4 sm:gap-5">
          {/* Left column: hero card + highlights */}
          <div className="flex flex-col gap-4 sm:gap-5 order-2 lg:order-1">
            <div className="relative overflow-hidden rounded-3xl p-6 sm:p-7 text-white bg-gradient-to-br from-[#ff8a4c] via-[#f4612f] to-[#d9401a] shadow-[0_20px_40px_-18px_rgba(217,64,26,0.6)]">
              <div className="pointer-events-none absolute -top-24 -right-16 w-72 h-72 rounded-full bg-white/15 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-28 left-10 w-64 h-64 rounded-full bg-[#ffb48a]/30 blur-3xl" />
              <div className="relative flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-medium">
                  <Sparkles size={12} /> {tab.id}
                </span>
                <span className="text-[11px] text-white/70 hidden sm:inline">Thikaana BusinessOS · 21 modules</span>
              </div>
              {/* key={tab.id} replays the pop-in each time the tab changes */}
              <div key={tab.id} style={{ animation: 'popUp .3s ease both' }}>
                <div className="relative mt-6 flex items-end gap-2">
                  <span className="text-5xl sm:text-6xl font-semibold tracking-tight leading-none">{tab.stat}</span>
                  <span className="text-sm text-white/80 mb-1.5">{tab.unit}</span>
                </div>
                <div className="relative mt-5">
                  <div className="h-2 rounded-full bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.28)_0_2px,transparent_2px_5px)]">
                    <div
                      className="h-2 rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.7)] transition-[width] duration-500 ease-out"
                      style={{ width: `${tab.progress}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-white/70 mt-2">
                    <span>{tab.from}</span>
                    <span>{tab.to}</span>
                  </div>
                </div>
                <p className="relative mt-5 text-sm text-white/85 max-w-md">{tab.blurb}</p>
              </div>
              <button
                type="button"
                onClick={() => fillDemo(tabUser.user, tabUser.pass)}
                className="relative mt-5 inline-flex items-center gap-2 rounded-full bg-white text-[#c13615] px-4 py-2 text-xs font-semibold shadow-sm transition hover:-translate-y-0.5"
              >
                Try it as {tabUser.label}
                <ArrowRight size={14} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {HIGHLIGHTS.map(({ icon: Icon, title, body }) => (
                <div key={title} className={`${card} p-4 transition hover:-translate-y-1`}>
                  <span className="grid place-items-center w-8 h-8 rounded-xl bg-[#fff1ea] text-[#e8461e] mb-3">
                    <Icon size={16} />
                  </span>
                  <p className="text-sm font-semibold text-slate-900">{title}</p>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{body}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right column: sign-in + demo accounts */}
          <div className="flex flex-col gap-4 sm:gap-5 order-1 lg:order-2">
            <div className={`${card} p-6 sm:p-7`}>
              <h2 className="text-lg font-semibold text-slate-900">Sign in</h2>
              <p className="text-sm text-slate-500 mb-5">Use your username, email or mobile.</p>
              <form onSubmit={submit} className="space-y-3">
                <label className="block">
                  <span className="block text-xs font-medium text-slate-500 mb-1.5">Username / Email / Mobile</span>
                  <input
                    className={field}
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="owner"
                    autoFocus
                  />
                </label>
                <label className="block">
                  <span className="block text-xs font-medium text-slate-500 mb-1.5">Password</span>
                  <div className="relative">
                    <input
                      className={`${field} pr-11`}
                      type={showPass ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                    >
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </label>
                {error && <p className="text-sm text-red-600">{error}</p>}
                <button
                  type="submit"
                  className="group w-full mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 hover:bg-black text-white font-medium py-3 text-sm shadow-[0_10px_24px_-10px_rgba(15,23,42,0.6)] transition active:scale-[0.98]"
                >
                  Log in
                  <ArrowRight size={16} className="transition group-hover:translate-x-0.5" />
                </button>
              </form>
            </div>

            <div className={`${card} p-5 sm:p-6`}>
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-sm font-semibold text-slate-900">Demo accounts</h3>
                <span className="rounded-full bg-[#fff1ea] text-[#e8461e] text-[11px] font-medium px-2.5 py-0.5">
                  {DEMO_USERS.length} roles
                </span>
              </div>
              <p className="text-xs text-slate-500 mb-3">
                No live database — all data is local &amp; resettable. Tap a role to fill it in.
              </p>
              <div className="divide-y divide-slate-100">
                {DEMO_USERS.map(({ icon: Icon, ...d }) => {
                  const active = identifier === d.user
                  return (
                    <button
                      key={d.user}
                      type="button"
                      onClick={() => fillDemo(d.user, d.pass)}
                      className={`w-full flex items-center gap-3 py-2.5 px-2 -mx-2 rounded-xl text-left transition ${
                        active ? 'bg-[#fff1ea]' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className={`grid place-items-center w-8 h-8 shrink-0 rounded-full ${
                          active ? 'bg-[#e8461e] text-white' : 'bg-[#f4f4f6] text-slate-600'
                        }`}
                      >
                        <Icon size={15} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-slate-800 truncate">{d.label}</span>
                        <span className="block text-[11px] text-slate-400 truncate">{d.hint}</span>
                      </span>
                      <span className="text-xs font-medium text-slate-500">{d.user}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
