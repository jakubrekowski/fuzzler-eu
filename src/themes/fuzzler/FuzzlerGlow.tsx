import React from 'react'

import { cn } from '@/utilities/ui'

import type { DecorProps } from '../decor'

/**
 * Fuzzler hero decor: three slow-drifting colour fields (indigo · red · orange), a halftone dot
 * field that fades out towards the copy, a 45° hatch band echoing the mascot frame, and film
 * grain on top. Every animation is transform-only and rests under prefers-reduced-motion.
 * Styles: `.fuzz-glow*` in ./theme.css.
 */
export const FuzzlerGlow: React.FC<DecorProps> = ({ className, ground }) => (
  <div aria-hidden="true" className={cn('fuzz-glow', ground && 'fuzz-glow--ground', className)}>
    <div className="fuzz-glow__blob fuzz-glow__blob--indigo" />
    <div className="fuzz-glow__blob fuzz-glow__blob--red" />
    <div className="fuzz-glow__blob fuzz-glow__blob--orange" />
    <div className="fuzz-glow__dots" />
    <div className="fuzz-glow__hatch" />
    <div className="fuzz-glow__grain" />
  </div>
)
