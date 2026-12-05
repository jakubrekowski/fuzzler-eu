import React from 'react'
import { cn } from '@/utilities/ui'
import { HighlightedText } from '@/components/HighlightedText'

export interface StatItemProps {
  label: string
  value: string
  suffix?: string
  className?: string
}

/** One key figure. Render inside a `<dl>`. */
export function StatItem({ label, value, suffix, className }: StatItemProps) {
  return (
    <div className={cn('flex flex-col', className)}>
      <dt className="meta mb-2">
        <HighlightedText>{label}</HighlightedText>
      </dt>
      <dd className="text-[38px] font-bold leading-none text-cream">
        <HighlightedText>{value}</HighlightedText>
        {suffix && (
          <span className="text-cream-dim/70 text-lg ml-1 font-semibold">
            <HighlightedText>{suffix}</HighlightedText>
          </span>
        )}
      </dd>
    </div>
  )
}
