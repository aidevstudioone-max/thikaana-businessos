import React from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, ArrowUpRight, CalendarClock, FileText, IndianRupee, Package, ReceiptIndianRupee, TrendingUp, Users, Wallet } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useModules } from '../context/ModuleContext'
import { COLLECTIONS, getAll } from '../lib/db'
import {
  customerName,
  inventoryHealthScore,
  lowStockItems,
  monthlySales,
  payables,
  receivables,
  salesByCategory,
  topCustomers,
  topProducts,
  totalStockValue
} from '../lib/selectors'
import {
  AreaChart,
  Avatar,
  Card,
  currency,
  currencyK,
  fmtDate,
  KpiCard,
  monthLabel,
  num,
  PageHeader,
  ProgressBar,
  Ring,
  RollNumber,
  StatusBadge
} from '../components/ui'
import type { Employee, Invoice, LeaveRequest, Product } from '../lib/types'
import EmployeeDashboard from './employee/EmployeeDashboard'

const pctChange = (a: number, b: number) => (b ? Math.round(((a - b) / b) * 100) : 0)
const CAT_COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-5)', 'var(--chart-4)']

function CardHead({ title, sub, to, cta }: { title: string; sub?: string; to?: string; cta?: string }) {
  return (
    <div className="flex items-start justify-between gap-3 mb-4">
      <div>
        <h3 className="font-semibold text-slate-900 tracking-[-0.01em]">{title}</h3>
        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
      </div>
      {to && (
        <Link to={to} className="group inline-flex items-center gap-1 text-xs font-medium text-brand-600 shrink-0">
          {cta ?? 'View all'}
          <ArrowUpRight size={13} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      )}
    </div>
  )
}

export default function Dashboard() {
  const { user, can } = useAuth()
  const { isEnabled } = useModules()

  // A user attached to an employee record who can't see company analytics gets
  // their personal home instead of the executive dashboard.
  if (user?.linkedEmployeeId && !can('analytics', 'view')) return <EmployeeDashboard />

  const ms = monthlySales()
  const thisM = ms[ms.length - 1]
  const prevM = ms[ms.length - 2] ?? thisM
  const ytdRevenue = ms.reduce((s, m) => s + m.revenue, 0)

  const ar = receivables()
  const ap = payables()
  const stock = totalStockValue()
  const health = inventoryHealthScore()

  const products = getAll<Product>(COLLECTIONS.products)
  const invoices = getAll<Invoice>(COLLECTIONS.invoices)
  const employees = getAll<Employee>(COLLECTIONS.employees)
  const leaves = getAll<LeaveRequest>(COLLECTIONS.leaveRequests)
  const openInvoices = invoices.filter((i) => ['SENT', 'PARTIAL', 'OVERDUE'].includes(i.status)).length
  const pendingLeave = leaves.filter((l) => l.status === 'PENDING').length
  const lowCount = lowStockItems().length
  const recent = [...invoices].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6)
  const cats = salesByCategory().slice(0, 5)
  const catTotal = cats.reduce((s, c) => s + c.revenue, 0) || 1
  const tops = topProducts(5)
  const topMax = Math.max(1, ...tops.map((t) => t.revenue))
  const collected = ar.total + ytdRevenue > 0 ? Math.round((1 - ar.total / (ytdRevenue * 1.18)) * 100) : 0
  const hour = new Date().getHours()

  return (
    <div>
      <PageHeader
        title={`Good ${hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'}, ${user?.name?.split(' ')[0]}`}
        subtitle={`${new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })} · ${openInvoices} open invoices and ${lowCount} items to reorder need you today.`}
      />

      {/* KPI row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mb-4">
        <KpiCard hero label="Revenue this month" value={currencyK(thisM.revenue)} delta={pctChange(thisM.revenue, prevM.revenue)} spark={ms.map((m) => m.revenue)} hint={`${num(thisM.invoiceCount)} invoices`} icon={<IndianRupee size={14} />} />
        <KpiCard label="Gross profit" value={currencyK(thisM.grossProfit)} delta={pctChange(thisM.grossProfit, prevM.grossProfit)} spark={ms.map((m) => m.grossProfit)} color="var(--chart-3)" hint={`${thisM.revenue ? Math.round((thisM.grossProfit / thisM.revenue) * 100) : 0}% margin`} icon={<TrendingUp size={14} />} delay={70} />
        <KpiCard label="Invoices raised" value={num(thisM.invoiceCount)} delta={pctChange(thisM.invoiceCount, prevM.invoiceCount)} spark={ms.map((m) => m.invoiceCount)} color="var(--chart-2)" hint="this month" icon={<FileText size={14} />} delay={140} />
        <KpiCard label="Receivables" value={currencyK(ar.total)} hint={`${currencyK(ar.overdue)} overdue · ${currencyK(ap.total)} payable`} icon={<Wallet size={14} />} delay={210} />
      </div>

      {/* Revenue chart + inventory health */}
      <div className="grid xl:grid-cols-3 gap-3 sm:gap-4 mb-4">
        <Card className="xl:col-span-2 p-4 sm:p-5 min-w-0" >
          <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
            <div>
              <h3 className="font-semibold text-slate-900">Revenue vs cost</h3>
              <p className="text-xs text-slate-400 mt-0.5">Last 12 months · hover for the month</p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-500"><i className="w-2.5 h-2.5 rounded-full" style={{ background: 'var(--chart-1)' }} />Revenue</span>
              <span className="inline-flex items-center gap-1.5 text-slate-500"><i className="w-2.5 h-2.5 rounded-full" style={{ background: 'var(--chart-2)' }} />Cost of goods</span>
              <Link to="/analytics" className="inline-flex items-center gap-1 font-medium text-brand-600">Analytics <ArrowUpRight size={13} /></Link>
            </div>
          </div>
          <div className="flex items-baseline gap-3 mb-3">
            <span className="text-[26px] font-semibold tracking-[-0.04em] text-slate-900"><RollNumber value={currencyK(ytdRevenue)} /></span>
            <span className="text-xs text-slate-400">in 12 months</span>
          </div>
          <AreaChart
            height={230}
            labels={ms.map((m) => monthLabel(m.month).split(' ')[0])}
            series={[
              { name: 'Revenue', values: ms.map((m) => m.revenue), color: 'var(--chart-1)' },
              { name: 'Cost', values: ms.map((m) => m.cogs), color: 'var(--chart-2)' }
            ]}
            format={(n) => currencyK(n)}
          />
        </Card>

        <Card className="p-4 sm:p-5">
          <CardHead title="Inventory health" sub={`${num(products.filter((p) => p.status === 'ACTIVE').length)} active products`} to="/stock/low" cta="Low stock" />
          <div className="flex items-center gap-5">
            <Ring value={health.score} size={128} color="var(--chart-1)">
              <span className="text-[30px] font-semibold tracking-[-0.04em] leading-none text-slate-900"><RollNumber value={String(health.score)} /></span>
              <span className="text-[10px] text-slate-400 mt-1">out of 100</span>
            </Ring>
            <div className="flex-1 min-w-0 space-y-3">
              {health.parts.map((p) => (
                <div key={p.label}>
                  <div className="flex justify-between text-[11.5px] text-slate-500 mb-1">
                    <span className="truncate pr-2">{p.label}</span>
                    <span className="num text-slate-700">{p.value}%</span>
                  </div>
                  <ProgressBar value={p.value} tone={p.value > 70 ? 'green' : p.value > 45 ? 'amber' : 'red'} />
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-5">
            <div className="rounded-xl bg-field px-3 py-2.5">
              <p className="text-[11px] text-slate-400">Stock at cost</p>
              <p className="num text-sm font-semibold text-slate-900 mt-0.5">{currencyK(stock.cost)}</p>
            </div>
            <div className="rounded-xl bg-field px-3 py-2.5">
              <p className="text-[11px] text-slate-400">At retail</p>
              <p className="num text-sm font-semibold text-slate-900 mt-0.5">{currencyK(stock.retail)}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent invoices · category mix · needs attention */}
      <div className="grid xl:grid-cols-[1.35fr_1fr_1fr] gap-3 sm:gap-4 mb-4">
        <Card className="p-4 sm:p-5 min-w-0">
          <CardHead title="Recent invoices" sub={`${openInvoices} still open`} to="/invoices" />
          <div className="space-y-1">
            {recent.map((inv, i) => (
              <Link key={inv.id} to={`/invoices/${inv.id}`} className="flex items-center gap-3 rounded-xl px-2 py-2 -mx-2 hover:bg-field transition-colors" style={{ animation: `popUp .4s ${i * 50}ms var(--ease) both` }}>
                <Avatar name={customerName(inv.customerId)} size={34} />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-slate-900 truncate">{customerName(inv.customerId)}</span>
                  <span className="num block text-[11px] text-slate-400 truncate">{inv.invoiceNo} · {fmtDate(inv.date)}</span>
                </span>
                <span className="num text-sm font-semibold text-slate-900 shrink-0">{currency(inv.total)}</span>
                <span className="hidden sm:inline-block w-[84px] text-right shrink-0"><StatusBadge status={inv.status} /></span>
              </Link>
            ))}
          </div>
        </Card>

        <Card className="p-4 sm:p-5 min-w-0">
          <CardHead title="Where sales come from" sub="Share of revenue by category" to="/analytics" cta="Analytics" />
          <div className="flex h-3 rounded-full overflow-hidden mb-5 gap-0.5">
            {cats.map((c, i) => (
              <span key={c.name} style={{ width: `${(c.revenue / catTotal) * 100}%`, background: CAT_COLORS[i], animation: `barRise .8s ${i * 80}ms var(--ease) both`, transformOrigin: 'left' }} />
            ))}
          </div>
          <div className="space-y-3">
            {cats.map((c, i) => (
              <div key={c.name} className="flex items-center gap-3 text-sm">
                <i className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: CAT_COLORS[i], boxShadow: `0 0 10px ${CAT_COLORS[i]}` }} />
                <span className="flex-1 min-w-0 truncate text-slate-600">{c.name}</span>
                <span className="num text-slate-900 font-medium">{currencyK(c.revenue)}</span>
                <span className="num w-10 text-right text-[11px] text-slate-400">{Math.round((c.revenue / catTotal) * 100)}%</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4 sm:p-5 min-w-0">
          <CardHead title="Needs attention" sub="Things waiting on someone" />
          <div className="space-y-2">
            {[
              { icon: ReceiptIndianRupee, label: 'Open invoices', value: String(openInvoices), to: '/invoices', tone: 'text-brand-600', bg: 'bg-brand-50' },
              { icon: AlertTriangle, label: 'Overdue value', value: currencyK(ar.overdue), to: '/invoices', tone: 'text-red-600', bg: 'bg-red-50' },
              { icon: Package, label: 'Low-stock SKUs', value: String(lowCount), to: '/stock/low', tone: 'text-amber-600', bg: 'bg-amber-50' },
              ...(isEnabled('leave') ? [{ icon: CalendarClock, label: 'Leave approvals', value: String(pendingLeave), to: '/leave', tone: 'text-brand-600', bg: 'bg-brand-50' }] : []),
              { icon: Users, label: 'Headcount', value: String(employees.filter((e) => e.status !== 'EXITED').length), to: '/employees', tone: 'text-emerald-600', bg: 'bg-emerald-50' }
            ].map((r, i) => (
              <Link key={r.label} to={r.to} className="group flex items-center gap-3 rounded-xl px-2 py-2 -mx-2 hover:bg-field transition-colors" style={{ animation: `popUp .4s ${i * 60}ms var(--ease) both` }}>
                <span className={`grid place-items-center w-8 h-8 rounded-lg ${r.bg} ${r.tone}`}><r.icon size={15} /></span>
                <span className="flex-1 text-sm text-slate-600">{r.label}</span>
                <span className={`num text-sm font-semibold ${r.tone}`}>{r.value}</span>
                <ArrowUpRight size={13} className="text-slate-300 group-hover:text-slate-600 transition-colors" />
              </Link>
            ))}
          </div>
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-3">
            <div className="flex justify-between text-[11.5px] text-slate-500 mb-1.5"><span>Billed vs still due</span><span className="num">{Math.max(0, Math.min(100, collected))}% collected</span></div>
            <ProgressBar value={Math.max(0, Math.min(100, collected))} />
          </div>
        </Card>
      </div>

      {/* Top products + top customers */}
      <div className="grid lg:grid-cols-2 gap-3 sm:gap-4">
        <Card className="p-4 sm:p-5 min-w-0">
          <CardHead title="Top products" sub="By revenue, last 12 months" to="/products" />
          <div className="space-y-3">
            {tops.map((r, i) => (
              <div key={r.product.id}>
                <div className="flex justify-between gap-3 text-sm mb-1">
                  <span className="truncate text-slate-600">{r.product.name}</span>
                  <span className="num text-slate-900 font-medium shrink-0">{currencyK(r.revenue)}</span>
                </div>
                <div className="h-1.5 rounded-full bg-field overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${(r.revenue / topMax) * 100}%`, background: 'linear-gradient(90deg, var(--chart-1), var(--chart-5))', animation: `barRise .9s ${i * 70}ms var(--ease) both`, transformOrigin: 'left' }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-4 sm:p-5 min-w-0">
          <CardHead title="Top customers" sub="By revenue, last 12 months" to="/customers" />
          <div className="space-y-1">
            {topCustomers(5).map((r, i) => (
              <Link key={r.customer.id} to={`/customers/${r.customer.id}`} className="flex items-center gap-3 rounded-xl px-2 py-1.5 -mx-2 hover:bg-field transition-colors" style={{ animation: `popUp .4s ${i * 50}ms var(--ease) both` }}>
                <span className="num w-5 text-[11px] text-slate-400">{String(i + 1).padStart(2, '0')}</span>
                <Avatar name={r.customer.name} size={30} />
                <span className="flex-1 min-w-0">
                  <span className="block text-sm text-slate-900 truncate">{r.customer.name}</span>
                  <span className="block text-[11px] text-slate-400">{r.invoices} invoices · {r.customer.type}</span>
                </span>
                <span className="num text-sm font-medium text-slate-900">{currencyK(r.revenue)}</span>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
