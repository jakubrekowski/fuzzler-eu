import React from 'react'
import { cn } from '@/utilities/ui'
import { HighlightedText } from '@/components/HighlightedText'

interface SectionHeaderProps {
  /** Not rendered: the design has no kicker labels above headings. Kept for CMS compatibility. */
  tagline?: string | null
  title: string
  description?: string | null
  className?: string
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  description,
  className,
}) => {
  return (
    <div
      className={cn(
        'fz-head flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-12 mb-14 md:mb-16',
        className,
      )}
    >
      <div className="max-w-2xl">
        <h2 className="h-section">
          <HighlightedText>{title}</HighlightedText>
        </h2>
      </div>
      {description && (
        <p className="text-cream-dim text-lg leading-relaxed lg:max-w-md lg:mb-1">
          <HighlightedText>{description}</HighlightedText>
        </p>
      )}
    </div>
  )
}
