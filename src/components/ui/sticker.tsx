import React from 'react'
import { cn } from '@/utilities/ui'

export type StickerColor = 'green' | 'orange' | 'white' | 'indigo' | 'graphite'

const colors: Record<StickerColor, string> = {
  green: 'bg-green text-on-signal',
  orange: 'bg-orange text-on-accent',
  white: 'bg-cream text-graphite-dark',
  indigo: 'bg-indigo text-cream',
  graphite: 'bg-graphite-dark text-cream',
}

/**
 * The brand's one playful motif: a slightly tilted sticker label with a hard drop shadow
 * (first used on the hero art). Reuse it for short facts worth noticing — never for body text.
 * It straightens on hover of its `group` parent.
 */
export function Sticker({
  children,
  color = 'green',
  rotate = -3,
  className,
}: {
  children: React.ReactNode
  color?: StickerColor
  rotate?: number
  className?: string
}) {
  return (
    <span
      className={cn(
        'fz-sticker inline-flex w-fit items-center justify-center rounded-lg px-3 py-2 font-rajdhani text-[13px] font-bold uppercase leading-none tracking-[0.12em] shadow-[0_4px_0_0_rgba(0,0,0,0.3)] transition-transform duration-200 group-hover:rotate-0',
        colors[color],
        className,
      )}
      data-color={color}
      style={{ rotate: `${rotate}deg` }}
    >
      {/*
        Optical centring: the negative margin cancels the letter-spacing added after the last
        glyph (horizontal), and text-box trims the line box to cap height so Rajdhani's uneven
        ascent/descent doesn't push the caps off-centre (vertical).
      */}
      <span className="block -mr-[0.12em] [text-box:trim-both_cap_alphabetic]">{children}</span>
    </span>
  )
}
