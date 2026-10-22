import React, { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import * as Icons from 'lucide-react'
import { ADMIN_NAV, MY_WORKSPACE_NAV, type NavSection } from '../lib/nav'
import { useAuth } from '../context/AuthContext'
import { useModules } from '../context/ModuleContext'
import { COLLECTIONS, getAll, load } from '../lib/db'
import type { Company, Notification } from '../lib/types'

function Icon({ name, className, size = 17 }: { name: string; className?: string; size?: number }) {
  const Cmp = (Icons as any)[name] || Icons.Circle
  return <Cmp className={className} size={size} strokeWidth={2} />
}

function itemMatches(path: string, pathname: string) {
  if (path === '/') return pathname === '/'
  return pathname === path || pathname.startsWith(path + '/')
}

const navItemCls = (isActive: boolean, muted = false) =>
  `flex items-center gap-2.5 px-3 py-2 rounded-full text-sm nav-liquid ${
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

  const sidebar = (
    <aside className="w-64 shrink-0 glass-card rounded-3xl text-slate-700 flex flex-col h-full">
      <div className="h-16 flex items-center gap-2.5 px-4 shrink-0">
        <span className="grid place-items-center w-9 h-9 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-white font-bold text-sm shadow-[0_4px_12px_-2px_rgba(232,70,30,0.5)]">
          T
        </span>
        <span className="leading-tight">
          <span className="block font-semibold text-slate-900 text-sm tracking-tight">BusinessOS</span>
          <span className="block text-[11px] text-slate-400">by Thikaana</span>
        </span>
      </div>
      <nav className="flex-1 overflow-y-auto soft-scroll pb-3 px-2.5 space-y-1">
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
                    <Icon name={item.icon} />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                ))}
              </div>
            )
          }

          const isActiveSection = sectionActive(section.items)
          const expanded = isExpanded(section.title)

          return (
            <div key={i}>
              <button
                onClick={() => toggleSection(section.title)}
                className={`w-full flex items-center justify-between px-3 py-2 mt-1 rounded-full nav-liquid text-[11px] font-bold uppercase tracking-wider ${
                  expanded || isActiveSection ? 'text-brand-600' : 'text-slate-400'
                }`}
              >
                <span>{section.title}</span>
                <Icon
                  name="ChevronDown"
                  size={13}
                  className={`transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`}
                />
              </button>
              {expanded && (
                <div className="space-y-1 pt-1 pl-1" style={{ animation: 'popUp .18s ease both' }}>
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
      <div className="mx-3 mb-3 flex items-center gap-2 rounded-2xl bg-field px-3 py-2 text-[11px] text-slate-500">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        Demo data · no live database
      </div>
    </aside>
  )

  return (
    <div className="h-screen bg-canvas p-0 sm:p-3 lg:p-4 text-slate-800">
      <div className="flex h-full gap-4 bg-panel sm:rounded-[28px] p-3 sm:p-4 shadow-[0_30px_80px_-40px_rgba(15,23,42,0.35)]">
        <div className="hidden lg:block h-full">{sidebar}</div>

        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <div className="absolute left-3 top-3 bottom-3 bg-white rounded-3xl" style={{ animation: 'popUp .2s ease both' }}>
              {sidebar}
            </div>
          </div>
        )}

        <div className="flex-1 flex flex-col min-w-0">
          <header className="flex items-center justify-between gap-3 mb-4 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <button
                className="lg:hidden glass-card rounded-full w-10 h-10 grid place-items-center text-slate-600 shrink-0"
                onClick={() => setOpen(true)}
                aria-label="Open menu"
              >
                <Icon name="Menu" />
              </button>
              <div className="glass-card rounded-full px-4 py-2 min-w-0 text-sm truncate">
                <span className="font-semibold text-slate-900">{company.name}</span>
                <span className="text-slate-400 hidden md:inline"> · {company.tagline}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <div className="glass-card rounded-full flex items-center p-1">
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
              <div className="glass-card rounded-full flex items-center gap-2.5 pl-1 pr-1 sm:pr-4 py-1">
                <span className="grid place-items-center w-8 h-8 rounded-full bg-slate-900 text-white text-xs font-semibold">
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
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
