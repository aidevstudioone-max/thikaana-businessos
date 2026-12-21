import React from 'react'
import { Card, PageHeader } from '../../components/ui'
import { useUiPrefs, type Theme } from '../../lib/uiprefs'

const THEMES: { id: Theme; name: string; blurb: string }[] = [
  { id: 'light', name: 'White', blurb: 'Clean white glass on a soft sapphire-and-amber glow. The default.' },
  { id: 'glass', name: 'Midnight', blurb: 'Deep navy, frosted panels and a glowing dashboard.' },
  { id: 'ledger', name: 'Ledger', blurb: 'Warm graph paper, ink lines and rubber-stamp statuses.' }
]

function Swatch({ id }: { id: Theme }) {
  if (id === 'light') {
    return (
      <div className="relative h-28 rounded-xl overflow-hidden bg-[#f6f8fc] border border-slate-200">
        <span className="absolute -left-6 -top-10 w-32 h-32 rounded-full bg-[#3458eb] opacity-20 blur-2xl" />
        <span className="absolute -right-6 -bottom-12 w-28 h-28 rounded-full bg-[#f59e0b] opacity-20 blur-2xl" />
        <span className="absolute left-3 top-3 bottom-3 w-8 rounded-lg bg-white shadow-sm" />
        <span className="absolute left-14 top-3 right-3 h-9 rounded-lg bg-gradient-to-br from-[#2b56ff] to-[#3f6bff] shadow" />
        <span className="absolute left-14 top-14 w-[38%] bottom-3 rounded-lg bg-white shadow-sm" />
        <span className="absolute right-3 top-14 w-[30%] bottom-3 rounded-lg bg-white shadow-sm" />
      </div>
    )
  }
  if (id === 'glass') {
    return (
      <div className="relative h-28 rounded-xl overflow-hidden bg-[#070b18]">
        <span className="absolute -left-6 -top-10 w-32 h-32 rounded-full bg-[#3662ff] opacity-60 blur-2xl" />
        <span className="absolute -right-6 -bottom-12 w-28 h-28 rounded-full bg-[#f5aa3c] opacity-50 blur-2xl" />
        <span className="absolute left-3 top-3 bottom-3 w-8 rounded-lg bg-white/10 border border-white/10" />
        <span className="absolute left-14 top-3 right-3 h-9 rounded-lg bg-gradient-to-br from-[#2b56ff] to-[#1b2f8f] border border-white/20" />
        <span className="absolute left-14 top-14 w-[38%] bottom-3 rounded-lg bg-white/10 border border-white/10" />
        <span className="absolute right-3 top-14 w-[30%] bottom-3 rounded-lg bg-white/10 border border-white/10" />
      </div>
    )
  }
  return (
    <div className="relative h-28 rounded-xl overflow-hidden bg-[#f6f2e9] bg-[linear-gradient(rgba(49,55,220,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(49,55,220,.08)_1px,transparent_1px)] bg-[length:12px_12px]">
      <span className="absolute left-3 top-3 bottom-3 w-8 rounded-lg bg-[#fffdf8] border border-black/15" />
      <span className="absolute left-14 top-3 right-3 h-9 rounded-lg bg-[#3137dc] border border-black shadow-[2px_2px_0_#191812]" />
      <span className="absolute left-14 top-14 w-[38%] bottom-3 rounded-lg bg-[#fffdf8] border border-black/15" />
      <span className="absolute right-3 top-14 w-[30%] bottom-3 rounded-lg bg-[#fffdf8] border border-black/15" />
      <span className="absolute right-6 bottom-5 px-1.5 text-[8px] font-mono font-bold text-[#d9412b] border-[1.5px] border-[#d9412b] rounded-sm -rotate-6">PAID</span>
    </div>
  )
}

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative w-12 h-7 rounded-full shrink-0 transition-colors ${on ? 'bg-brand-600' : 'bg-slate-300'}`}
    >
      <span className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all duration-300 ${on ? 'left-6' : 'left-1'}`} />
    </button>
  )
}

/** Personal look & feel — saved in this browser only, never touched by "Reset demo data". */
export function AppearanceCard() {
  const [prefs, setPrefs] = useUiPrefs()
  return (
    <Card className="p-5 mb-4">
      <div className="flex items-baseline justify-between gap-3 mb-1">
        <h3 className="font-semibold text-slate-800">Appearance</h3>
        <span className="text-[11px] text-slate-400">Saved for you, in this browser</span>
      </div>
      <p className="text-sm text-slate-500 mb-4">Choose how BusinessOS looks and how the side menu behaves.</p>

      <div className="grid sm:grid-cols-3 gap-3 mb-5" role="radiogroup" aria-label="Theme">
        {THEMES.map((t) => {
          const active = prefs.theme === t.id
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setPrefs({ theme: t.id })}
              className={`text-left rounded-2xl p-2.5 border transition ${active ? 'border-brand-600 ring-4 ring-brand-600/20' : 'border-slate-200 hover:border-slate-400'}`}
            >
              <Swatch id={t.id} />
              <div className="flex items-center justify-between mt-3 px-1">
                <span className="font-medium text-slate-900">{t.name}</span>
                {active && <span className="text-[11px] font-semibold text-brand-600">In use</span>}
              </div>
              <p className="text-xs text-slate-500 px-1 mt-0.5 mb-1">{t.blurb}</p>
            </button>
          )
        })}
      </div>

      <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4">
        <div>
          <p className="text-sm font-medium text-slate-900">Collapse the side menu</p>
          <p className="text-xs text-slate-500 mt-0.5">
            Shrinks the menu to icons and opens it while your mouse is over it. Turn off to keep it open all the time.
          </p>
        </div>
        <Switch on={prefs.hoverSidebar} onChange={(v) => setPrefs({ hoverSidebar: v })} label="Collapse the side menu" />
      </div>
    </Card>
  )
}

export default function Appearance() {
  return (
    <div>
      <PageHeader title="Appearance" subtitle="Your theme and side-menu preferences. Other people's choices aren't affected." />
      <AppearanceCard />
    </div>
  )
}
