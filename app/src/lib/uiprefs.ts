import { useEffect, useState } from 'react'

/**
 * Per-browser look & feel. Kept apart from the business data in db.ts so that
 * "Reset demo data" never wipes someone's theme choice.
 */
export type Theme = 'light' | 'glass' | 'ledger'
export interface UiPrefs {
  theme: Theme
  /** Sidebar shrinks to icons and opens while the pointer is over it. */
  hoverSidebar: boolean
}

const KEY = 'bos.uiprefs.v2'
const EVT = 'bos:uiprefs'
const DEFAULTS: UiPrefs = { theme: 'light', hoverSidebar: true }

export function readPrefs(): UiPrefs {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }
  } catch {
    return DEFAULTS
  }
}

export function writePrefs(patch: Partial<UiPrefs>) {
  const next = { ...readPrefs(), ...patch }
  try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* private mode */ }
  applyTheme(next.theme)
  window.dispatchEvent(new CustomEvent(EVT))
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', theme === 'glass' ? '#070b18' : theme === 'ledger' ? '#f6f2e9' : '#f6f8fc')
}

export function useUiPrefs(): [UiPrefs, (p: Partial<UiPrefs>) => void] {
  const [prefs, setPrefs] = useState<UiPrefs>(readPrefs)
  useEffect(() => {
    const on = () => setPrefs(readPrefs())
    window.addEventListener(EVT, on)
    window.addEventListener('storage', on)
    return () => {
      window.removeEventListener(EVT, on)
      window.removeEventListener('storage', on)
    }
  }, [])
  return [prefs, writePrefs]
}
