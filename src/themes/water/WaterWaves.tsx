import React from 'react'

import { cn } from '@/utilities/ui'

import type { DecorProps } from '../decor'

/**
 * "Low tide" wave lines, 14 px pitch. Two masked layers, each carrying every other line,
 * drift in opposite directions (transform only — no repaint per frame). Rests under
 * prefers-reduced-motion. Styles: `.water-waves*` in ./theme.css.
 */
export const WaterWaves: React.FC<DecorProps> = ({ className, ground }) => (
  <div aria-hidden="true" className={cn('water-waves', ground && 'water-waves--ground', className)}>
    <div className="water-waves__layer water-waves__layer--a" />
    <div className="water-waves__layer water-waves__layer--b" />
  </div>
)
