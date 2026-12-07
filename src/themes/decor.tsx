'use client'

import React from 'react'

import { useSiteTheme } from '@/providers/SiteTheme'
import { cn } from '@/utilities/ui'

import type { SiteThemeId } from './registry'
import { FuzzlerGlow } from './fuzzler/FuzzlerGlow'
import { WaterWaves } from './water/WaterWaves'

/**
 * Decor slots let a theme inject its own markup (animations, textures, objects) into fixed
 * places of the layout — not just recolour it. A theme without a component for a slot renders
 * nothing there, so the default look is untouched.
 *
 * Mounting contract: the host is `relative isolate overflow-hidden`; the decor sits at
 * `-z-10`, above the host's background and below its content.
 */
export type DecorSlot = 'hero'

export type DecorProps = {
  /** Paint the theme's hero ground (`--glow-bg`) under the decor — for hosts on a flat surface. */
  ground?: boolean
  className?: string
}

const themeDecor: Partial<Record<SiteThemeId, Partial<Record<DecorSlot, React.ComponentType<DecorProps>>>>> = {
  fuzzler: { hero: FuzzlerGlow },
  water: { hero: WaterWaves },
}

export const ThemeDecor: React.FC<DecorProps & { slot: DecorSlot }> = ({ slot, className, ground }) => {
  const { themeId } = useSiteTheme()
  const Component = themeDecor[themeId]?.[slot]
  if (!Component) return null
  return <Component className={cn('pointer-events-none absolute inset-0 -z-10', className)} ground={ground} />
}
