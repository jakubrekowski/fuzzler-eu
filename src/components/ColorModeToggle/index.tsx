'use client'

import { Monitor, Moon, Sun } from 'lucide-react'
import React from 'react'

import type { ModePreference } from '@/themes/registry'
import { useSiteTheme } from '@/providers/SiteTheme'
import { cn } from '@/utilities/ui'
import { useDictionary } from '@/i18n/client'

const order: ModePreference[] = ['system', 'light', 'dark']

const icons: Record<ModePreference, React.ComponentType<{ className?: string }>> = {
  system: Monitor,
  light: Sun,
  dark: Moon,
}

/**
 * Cycles system → light → dark. Renders only when the active site theme has both modes.
 * Every state's icon is in the markup and CSS shows the one matching `data-mode-pref` on
 * <html> (set by the head script before first paint), so nothing swaps after hydration.
 */
export const ColorModeToggle: React.FC<{ className?: string; withLabel?: boolean }> = ({
  className,
  withLabel,
}) => {
  const { canSwitchMode, preference, setPreference } = useSiteTheme()
  const t = useDictionary().colorMode
  const names = t.modes
  if (!canSwitchMode) return null

  const next = order[(order.indexOf(preference) + 1) % order.length] ?? 'system'

  return (
    <button
      type="button"
      onClick={() => setPreference(next)}
      className={cn('color-mode-toggle', className)}
      aria-label={t.toggleLabel(names[preference], names[next])}
      title={t.current(names[preference])}
    >
      {order.map((pref) => {
        const Icon = icons[pref]
        return (
          <span key={pref} data-pref={pref} className="items-center">
            <Icon className="h-4 w-4 shrink-0" />
          </span>
        )
      })}
      {withLabel && (
        <span>
          {order.map((pref) => (
            <span key={pref} data-pref={pref}>
              {t.mode(names[pref])}
            </span>
          ))}
        </span>
      )}
    </button>
  )
}
