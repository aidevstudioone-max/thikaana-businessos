import React from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import * as Icons from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useModules } from '../context/ModuleContext'
import type { NavItem } from '../lib/nav'

function Icon({ name, className }: { name: string; className?: string }) {
  const Cmp = (Icons as any)[name] || Icons.Circle
  return <Cmp className={className} size={16} strokeWidth={2} />
}

export default function PortalLayout({ nav, brand, emoji }: { nav: NavItem[]; brand: string; emoji: string }) {
  const { user, role, logout } = useAuth()
  const { isEnabled } = useModules()
  const navigate = useNavigate()

  const items = nav.filter((i) => i.moduleId === null || isEnabled(i.moduleId))

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-canvas p-0 sm:p-3 lg:p-4 text-slate-800">
      <div className="min-h-screen sm:min-h-[calc(100vh-1.5rem)] lg:min-h-[calc(100vh-2rem)] bg-panel sm:rounded-[28px] p-3 sm:p-5 shadow-[0_30px_80px_-40px_rgba(15,23,42,0.35)] flex flex-col">
        <header className="max-w-6xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="glass-card rounded-full flex items-center gap-2.5 pl-1.5 pr-4 py-1.5 min-w-0">
            <span className="grid place-items-center w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-white text-base shadow-[0_4px_12px_-2px_rgba(232,70,30,0.5)]">
              {emoji}
            </span>
            <span className="font-semibold text-sm text-slate-900 truncate">{brand}</span>
          </div>
          <nav className="glass-card rounded-full order-3 md:order-2 w-full md:w-auto flex gap-1 p-1.5 overflow-x-auto soft-scroll">
            {items.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                    isActive ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:text-slate-900 hover:bg-field'
                  }`
                }
              >
                <Icon name={item.icon} />
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="glass-card rounded-full flex items-center gap-2.5 pl-1 pr-1 py-1 order-2 md:order-3">
            <span className="grid place-items-center w-8 h-8 rounded-full bg-slate-900 text-white text-xs font-semibold">
              {(user?.name ?? '?').split(' ').map((p) => p[0]).slice(0, 2).join('')}
            </span>
            <span className="leading-tight hidden sm:block">
              <span className="block text-sm font-medium text-slate-900">{user?.name}</span>
              <span className="block text-[11px] text-slate-400">{role?.name}</span>
            </span>
            <button
              onClick={handleLogout}
              className="w-8 h-8 grid place-items-center rounded-full text-slate-500 hover:bg-red-50 hover:text-red-600"
              title="Logout"
              aria-label="Logout"
            >
              <Icons.LogOut size={16} />
            </button>
          </div>
        </header>
        <main className="flex-1 w-full max-w-6xl mx-auto">
          <Outlet />
        </main>
        <footer className="text-center text-[11px] text-slate-400 pt-5">
          Thikaana BusinessOS · demo data, no live database
        </footer>
      </div>
    </div>
  )
}
