import * as React from 'react'
import * as LucideIcons from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/utilities/ui'
import { HighlightedText } from '@/components/HighlightedText'

interface FeatureCardProps {
  className?: string
  /** Accent of the top bar: purple → indigo→red, brown → orange→red, green → green→indigo. */
  color?: string | null
  iconName?: string
  title?: string | null
  children?: React.ReactNode
  footerLeft?: string
  footerRight?: string
  href?: string
}

/**
 * A feature as a plain column: hairline on top, inline icon, title, copy.
 * No tinted card, no icon box — whitespace and the rule do the grouping.
 */
const accentBar: Record<string, string> = {
  purple: 'from-indigo to-red',
  brown: 'from-orange to-red',
  green: 'from-green to-indigo',
}

export function FeatureCard({
  className,
  color,
  iconName,
  title,
  children,
  footerLeft,
  footerRight,
  href,
}: FeatureCardProps) {
  const Icon = iconName
    ? ((LucideIcons as unknown as Record<string, LucideIcons.LucideIcon>)[iconName] ?? null)
    : null
  // With a link, footerRight was a "more" label; the linked title replaces it.
  const footer = [footerLeft, href ? null : footerRight].filter(Boolean).join(' · ')

  return (
    <div className={cn('fz-feature group relative flex flex-col pt-8', className)} data-color={color ?? 'purple'}>
      {/* Brand-gradient bar instead of a tinted card */}
      <span
        aria-hidden
        className={cn(
          'fz-feature-bar absolute inset-x-0 top-0 h-1 rounded-full bg-gradient-to-r',
          accentBar[color ?? 'purple'] ?? accentBar.purple,
        )}
      />
      {Icon && <Icon aria-hidden size={28} strokeWidth={1.5} className="mb-6 text-orange" />}

      <h3 className="h-item text-3xl">
        {href ? (
          <Link
            href={href}
            className="underline decoration-transparent decoration-2 underline-offset-[6px] transition-colors hover:decoration-orange"
          >
            <HighlightedText>{title}</HighlightedText>
          </Link>
        ) : (
          <HighlightedText>{title}</HighlightedText>
        )}
      </h3>

      <div className="mt-4 flex-1 text-lg leading-snug text-cream-dim">
        {typeof children === 'string' ? <HighlightedText>{children}</HighlightedText> : children}
      </div>

      {footer && (
        <p className="meta mt-6">
          <HighlightedText>{footer}</HighlightedText>
        </p>
      )}
    </div>
  )
}
