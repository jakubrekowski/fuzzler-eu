import React from 'react'
import { cn } from '@/utilities/ui'

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'outline' | 'green' | 'orange' | 'white'
  /** @deprecated Status dots were removed from the design; kept for API compatibility. */
  dot?: boolean
}

export function Badge({ className, variant = 'default', dot: _dot, children, ...props }: BadgeProps) {
  const variants = {
    default: 'bg-white/[0.06] text-cream-dim',
    outline: 'border border-white/15 text-cream',
    green: 'bg-green text-graphite-dark',
    orange: 'bg-orange text-graphite-dark',
    white: 'bg-cream text-graphite-dark',
  }

  return (
    <div
      className={cn(
        'inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-full text-[13px] uppercase leading-none tracking-[0.12em] font-bold',
        variants[variant],
        className,
      )}
      {...props}
    >
      {/* Optical centring — see Sticker */}
      <span className="block -mr-[0.12em] [text-box:trim-both_cap_alphabetic]">{children}</span>
    </div>
  )
}
