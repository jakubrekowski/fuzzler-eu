'use client'

import React, { createContext, use, useCallback, useEffect, useMemo, useState } from 'react'

import {
  type ColorMode,
  type ModePreference,
  type SiteThemeId,
  modeStorageKey,
  siteThemes,
  themeHasModeSwitch,
} from '@/themes/registry'

type SiteThemeContextValue = {
  themeId: SiteThemeId
  /** True when the active theme ships both a light and a dark variant. */
  canSwitchMode: boolean
  preference: ModePreference
  /** `undefined` until hydrated for switchable themes (the DOM already shows the right mode). */
  mode: ColorMode | undefined
  setPreference: (preference: ModePreference) => void
}

const SiteThemeContext = createContext<SiteThemeContextValue | null>(null)

const systemQuery = '(prefers-color-scheme: light)'

function readStoredPreference(): ModePreference {
  try {
    const value = window.localStorage.getItem(modeStorageKey)
    return value === 'light' || value === 'dark' ? value : 'system'
  } catch {
    return 'system'
  }
}

function systemMode(): ColorMode {
  return window.matchMedia(systemQuery).matches ? 'light' : 'dark'
}

function applyMode(mode: ColorMode, preference: ModePreference, themeId: SiteThemeId) {
  const root = document.documentElement
  root.setAttribute('data-mode', mode)
  root.setAttribute('data-mode-pref', preference)
  const color = (siteThemes[themeId].themeColor as Partial<Record<ColorMode, string>>)[mode]
  if (color) {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color)
  }
}

export const SiteThemeProvider: React.FC<{ themeId: SiteThemeId; children: React.ReactNode }> = ({
  themeId,
  children,
}) => {
  const canSwitchMode = themeHasModeSwitch(themeId)
  const fixedMode = siteThemes[themeId].modes[0]

  const [preference, setPreferenceState] = useState<ModePreference>('system')
  const [mode, setMode] = useState<ColorMode | undefined>(canSwitchMode ? undefined : fixedMode)

  // Sync React state with what the inline head script already painted.
  useEffect(() => {
    if (!canSwitchMode) return
    const stored = readStoredPreference()
    const resolved = stored === 'system' ? systemMode() : stored
    setPreferenceState(stored)
    setMode(resolved)
    applyMode(resolved, stored, themeId)
  }, [canSwitchMode, themeId])

  // Follow the OS while the visitor has not picked a mode.
  useEffect(() => {
    if (!canSwitchMode || preference !== 'system') return
    const mql = window.matchMedia(systemQuery)
    const onChange = () => {
      const next = systemMode()
      setMode(next)
      applyMode(next, 'system', themeId)
    }
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [canSwitchMode, preference, themeId])

  const setPreference = useCallback(
    (next: ModePreference) => {
      if (!canSwitchMode) return
      try {
        if (next === 'system') window.localStorage.removeItem(modeStorageKey)
        else window.localStorage.setItem(modeStorageKey, next)
      } catch {
        // Private mode / blocked storage: the switch still works for this page view.
      }
      const resolved = next === 'system' ? systemMode() : next
      setPreferenceState(next)
      setMode(resolved)
      applyMode(resolved, next, themeId)
    },
    [canSwitchMode, themeId],
  )

  const value = useMemo(
    () => ({ themeId, canSwitchMode, preference, mode, setPreference }),
    [themeId, canSwitchMode, preference, mode, setPreference],
  )

  return <SiteThemeContext value={value}>{children}</SiteThemeContext>
}

export function useSiteTheme(): SiteThemeContextValue {
  const ctx = use(SiteThemeContext)
  if (!ctx) throw new Error('useSiteTheme must be used inside <SiteThemeProvider>')
  return ctx
}
