import React, { useEffect, useMemo, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import * as Icons from 'lucide-react'
import { ADMIN_NAV, MY_WORKSPACE_NAV, type NavSection } from '../lib/nav'
import { useAuth } from '../context/AuthContext'
import { useModules } from '../context/ModuleContext'
import { COLLECTIONS, getAll, load } from '../lib/db'
import type { Company, Notification } from '../lib/types'
import { lowStockItems, monthlySales, payables, receivables } from '../lib/selectors'
import { currencyK } from '../lib/format'
import { useUiPrefs } from '../lib/uiprefs'

const SECTION_ICON: Record<string, string> = {
  Inventory: 'Package', Purchasing: 'ShoppingBag', Sales: 'ReceiptIndianRupee', Finance: 'Landmark',
  'Human Resources': 'Users', CRM: 'Target', Intelligence: 'Sparkles', System: 'Settings2', 'My Workspace': 'UserRound'
}

/** A scrolling tape of the figures an owner glances at all day. */
function Ticker() {
  const items = useMemo(() => {
    try {
      const ms = monthlySales()
      const thisM = ms[ms.length - 1]
      const prevM = ms[ms.length - 2] ?? thisM
      const ch = prevM?.revenue ? Math.round(((thisM.revenue - prevM.revenue) / prevM.revenue) * 100) : 0
      const ar = receivables()
      const ap = payables()
      return [
        { k: 'SALES MTD', v: currencyK(thisM?.revenue ?? 0), d: `${ch >= 0 ? '▲' : '▼'} ${Math.abs(ch)}%`, up: ch >= 0 },
        { k: 'RECEIVABLE', v: currencyK(ar.total), d: `${currencyK(ar.overdue)} overdue`, up: ar.overdue === 0 },
        { k: 'PAYABLE', v: currencyK(ap.total), d: 'to suppliers', up: true },
        { k: 'LOW STOCK', v: String(lowStockItems().length), d: 'SKUs to reorder', up: false },
        { k: 'GROSS PROFIT', v: currencyK(thisM?.grossProfit ?? 0), d: 'this month', up: true }
      ]
    } catch {
      return []
    }
  }, [])
  if (!items.length) return null
  const row = [...items, ...items]
  return (
    <div className="ticker hidden md:block flex-1 min-w-0 glass-card rounded-lg py-2">
      <div className="ticker-track">
        {row.map((it, i) => (
          <span key={i} className="num inline-flex items-center gap-2 px-5 text-[11.5px] whitespace-nowrap border-r border-dashed border-slate-300">
            <span className="text-slate-400 tracking-[0.1em]">{it.k}</span>
            <b className="font-semibold text-slate-900">{it.v}</b>
            <span className={it.up ? 'text-emerald-700' : 'text-stamp'}>{it.d}</span>
          </span>
        ))}
      </div>
    </div>
  )
}

function Icon({ name, className, size = 17 }: { name: string; className?: string; size?: number }) {
  const Cmp = (Icons as any)[name] || Icons.Circle
  return <Cmp className={className} size={size} strokeWidth={2} />
}

function itemMatches(path: string, pathname: string) {
  if (path === '/') return pathname === '/'
  return pathname === path || pathname.startsWith(path + '/')
}

const navItemCls = (isActive: boolean, muted = false) =>
  `flex items-center gap-2.5 px-3 py-[7px] rounded-md text-[13.5px] nav-liquid ${
    isActive
      ? 'nav-liquid-active text-white font-medium'
      : muted
      ? 'text-slate-500 hover:text-slate-900'
      : 'text-slate-700 hover:text-slate-900'
  }`

export default function Layout() {
  const { user, role, logout, can, isSuperAdmin } = useAuth()
  const { isEnabled } = useModules()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false) // mobile drawer
  const [prefs] = useUiPrefs()
  const [hovered, setHovered] = useState(false)
  const leaveTimer = React.useRef<number>()
  const collapsible = prefs.hoverSidebar
  const peek = () => { window.clearTimeout(leaveTimer.current); setHovered(true) }
  const unpeek = () => { leaveTimer.current = window.setTimeout(() => setHovered(false), 140) }
  const company = load<Company>(COLLECTIONS.company, {} as Company)
  const unread = getAll<Notification>(COLLECTIONS.notifications).filter((n) => !n.read).length

  const isAdminUser = role?.id === 'role_owner' || isSuperAdmin

  const visibleSections: NavSection[] = ADMIN_NAV.map((section) => ({
    ...section,
    items: section.items.filter((item) => {
      if (item.adminOnly && !isAdminUser) return false
      if (item.moduleId === null) return true
      return isEnabled(item.moduleId) && can(item.moduleId, 'view')
    })
  })).filter((s) => s.items.length > 0)

  // Self-service section for anyone attached to an employee record.
  if (user?.linkedEmployeeId) {
    const items = MY_WORKSPACE_NAV.filter((it) => it.moduleId === null || isEnabled(it.moduleId))
    if (items.length) visibleSections.push({ title: 'My Workspace', items })
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const sectionActive = (items: { path: string }[]) => items.some((it) => itemMatches(it.path, pathname))

  // Exclusive accordion: whichever section holds the current route opens by default;
  // opening any section (by click) closes every other one, since only one title is ever tracked.
  const activeSectionTitle = visibleSections.find((s) => s.title && sectionActive(s.items))?.title ?? null
  const [openSection, setOpenSection] = useState<string | null>(activeSectionTitle)
  const [manuallyClosed, setManuallyClosed] = useState(false)

  useEffect(() => {
    setOpenSection(activeSectionTitle)
    setManuallyClosed(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  const isExpanded = (title: string) => !manuallyClosed && openSection === title

  const toggleSection = (title: string) => {
    if (isExpanded(title)) {
      setManuallyClosed(true)
    } else {
      setOpenSection(title)
      setManuallyClosed(false)
    }
  }

  const renderSidebar = (collapsed: boolean) => (
    <aside className={`${collapsed ? 'side-collapsed' : ''} ${collapsible ? 'side-floating' : ''} w-full shrink-0 glass-card rounded-2xl text-slate-700 flex flex-col h-full bg-[linear-gradient(transparent_31px,rgba(49,55,220,0.07)_32px)] bg-[length:100%_32px]`}>
      <div className="h-16 flex items-center gap-2.5 px-[18px] shrink-0 border-b border-dashed border-slate-300 mb-2 overflow-hidden">
        <span className="grid place-items-center w-9 h-9 shrink-0 rounded-lg bg-brand-600 text-white font-bold text-sm border border-slate-900 ink-shadow-xs num">
          T/
        </span>
        <span className="leading-tight side-label">
          <span className="block font-semibold text-slate-900 text-[15px] tracking-[-0.02em]">BusinessOS</span>
          <span className="num block text-[10px] uppercase tracking-[0.14em] text-slate-400">by Thikaana</span>
        </span>
      </div>
      <nav className={`flex-1 ${collapsed ? 'overflow-hidden' : 'overflow-y-auto'} overflow-x-hidden soft-scroll pb-3 px-2.5 space-y-1`}>
        {visibleSections.map((section, i) => {
          if (!section.title) {
            return (
              <div key={i} className="space-y-1">
                {section.items.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) => navItemCls(isActive)}
                  >
                    <Icon name={item.icon} className="shrink-0" />
                    <span className="truncate side-label">{item.label}</span>
                  </NavLink>
                ))}
              </div>
            )
          }

          const isActiveSection = sectionActive(section.items)
          const expanded = !collapsed && isExpanded(section.title)

          if (collapsed) {
            return (
              <button
                key={i}
                type="button"
                title={section.title}
                onClick={() => { setOpenSection(section.title); setManuallyClosed(false) }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md nav-liquid ${isActiveSection ? 'text-brand-600 bg-brand-50' : 'text-slate-500'}`}
              >
                <Icon name={SECTION_ICON[section.title] || 'Folder'} className="shrink-0" />
                <span className="side-label text-sm">{section.title}</span>
              </button>
            )
          }

          return (
            <div key={i}>
              <button
                onClick={() => toggleSection(section.title)}
                className={`w-full flex items-center justify-between px-3 py-2 mt-1 rounded-md nav-liquid num text-[10.5px] font-medium uppercase tracking-[0.14em] ${
                  expanded || isActiveSection ? 'text-brand-600' : 'text-slate-400'
                }`}
              >
                <span><span className="text-slate-300 mr-1.5">§</span>{section.title}</span>
                <Icon
                  name="ChevronDown"
                  size={13}
                  className={`transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`}
                />
              </button>
              {expanded && (
                <div className="space-y-0.5 pt-1 pl-2 ml-3 border-l border-dashed border-slate-300" style={{ animation: 'popUp .25s var(--ease) both' }}>
                  {section.items.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === '/' || section.items.some((o) => o.path !== item.path && o.path.startsWith(item.path + '/'))}
                      onClick={() => setOpen(false)}
                      className={({ isActive }) => navItemCls(isActive, true)}
                    >
                      <Icon name={item.icon} size={16} />
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </nav>
      <div className="mx-3 mb-3 flex items-center gap-2 rounded-lg border border-dashed border-slate-300 px-[11px] py-2 num text-[10.5px] text-slate-500 overflow-hidden">
        <span className="live-dot shrink-0" />
        <span className="side-label">Demo data · stored in this browser</span>
      </div>
    </aside>
  )

  return (
    <div className="h-screen paper-grid p-0 sm:p-3 lg:p-4 text-slate-800">
      <span className="aurora-mid" aria-hidden="true" />
      <div className="flex h-full gap-4 p-3 sm:p-2">
        {collapsible ? (
          <div className="hidden lg:block h-full w-[76px] shrink-0 relative z-30">
            <div
              className="absolute left-0 top-0 bottom-0 transition-[width] duration-300 ease-[cubic-bezier(.22,1,.3,1)]"
              style={{ width: hovered ? 256 : 76 }}
              onMouseEnter={peek}
              onMouseLeave={unpeek}
              onFocus={peek}
              onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) unpeek() }}
            >
              {renderSidebar(!hovered)}
            </div>
          </div>
        ) : (
          <div className="hidden lg:block h-full w-64 shrink-0">{renderSidebar(false)}</div>
        )}

        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <div className="absolute left-3 top-3 bottom-3 w-64 rounded-2xl" style={{ animation: 'sheetIn .3s var(--ease) both' }}>
              {renderSidebar(false)}
            </div>
          </div>
        )}

        <div className="flex-1 flex flex-col min-w-0">
          <header className="flex items-center justify-between gap-3 mb-4 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <button
                className="lg:hidden glass-card rounded-lg w-10 h-10 grid place-items-center text-slate-600 shrink-0"
                onClick={() => setOpen(true)}
                aria-label="Open menu"
              >
                <Icon name="Menu" />
              </button>
              <div className="glass-card rounded-lg px-4 py-2 min-w-0 text-sm truncate xl:max-w-[260px]">
                <span className="font-semibold text-slate-900">{company.name}</span>
                <span className="text-slate-400 hidden md:inline xl:hidden"> · {company.tagline}</span>
              </div>
            </div>
            <Ticker />
            <div className="flex items-center gap-2 shrink-0">
              <div className="glass-card rounded-lg flex items-center p-1">
                <NavLink
                  to="/notifications"
                  className="relative w-8 h-8 grid place-items-center rounded-full text-slate-500 hover:bg-field hover:text-slate-900"
                  aria-label="Notifications"
                >
                  <Icon name="Bell" size={16} />
                  {unread > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-brand-600 text-white text-[10px] font-semibold rounded-full min-w-[1rem] h-4 px-1 flex items-center justify-center ring-2 ring-white">
                      {unread}
                    </span>
                  )}
                </NavLink>
                <button
                  onClick={handleLogout}
                  className="w-8 h-8 grid place-items-center rounded-full text-slate-500 hover:bg-red-50 hover:text-red-600"
                  title="Logout"
                  aria-label="Logout"
                >
                  <Icon name="LogOut" size={16} />
                </button>
              </div>
              <div className="glass-card rounded-lg flex items-center gap-2.5 pl-1 pr-1 sm:pr-4 py-1">
                <span className="grid place-items-center w-8 h-8 rounded-md bg-brand-600 text-white text-xs font-semibold num">
                  {(user?.name ?? '?').split(' ').map((p) => p[0]).slice(0, 2).join('')}
                </span>
                <span className="leading-tight hidden sm:block">
                  <span className="block text-sm font-medium text-slate-900">{user?.name}</span>
                  <span className="block text-[11px] text-slate-400">{role?.name}</span>
                </span>
              </div>
            </div>
          </header>
          <main className="flex-1 overflow-y-auto soft-scroll -mx-1 px-1 pb-2">
            <div key={pathname} className="page-enter">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
