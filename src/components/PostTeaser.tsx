import React from 'react'
import Link from 'next/link'
import type { Post } from '@/payload-types'
import { cn } from '@/utilities/ui'
import { HighlightedText } from '@/components/HighlightedText'
import { PostHeroImage } from '@/components/PostHeroImage'
import { Sticker } from '@/components/ui/sticker'
import { getPrimaryCategory } from '@/utilities/categoryBadge'
import { getPostSeason } from '@/utilities/seasons'
import { getReadingTimeMinutes } from '@/utilities/readingTime'
import type { Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { formatDate } from '@/i18n/format'
import { routes } from '@/i18n/paths'

/** Brand gradients behind post pictures (and the fallback when a post has none). */
const GRADIENTS = [
  'from-indigo to-red',
  'from-orange to-red',
  'from-green to-indigo',
  'from-indigo-deep to-orange',
  'from-red to-indigo-deep',
  'from-orange to-green',
]

export const pickPostGradient = (seed: string | number): string => {
  const hash = String(seed)
    .split('')
    .reduce((a, c) => a + c.charCodeAt(0), 0)
  return GRADIENTS[Math.abs(hash) % GRADIENTS.length]!
}

const STICKER_COLORS = ['orange', 'green', 'white'] as const

export const formatPostDate = (locale: Locale, iso?: string | null) =>
  formatDate(locale, iso, { day: '2-digit', month: '2-digit', year: 'numeric' })

/** The grid posts sit in: a hairline-divided list on phones, a card grid from `sm` up. */
export const POST_GRID_CLASS =
  'grid grid-cols-1 max-sm:divide-y max-sm:divide-veil/10 max-sm:border-y max-sm:border-veil/10 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-3'

type PostTeaserProps = {
  post: Post
  /**
   * Current locale. A prop (not a hook) because the teaser renders both in server components
   * and inside client components.
   */
  locale: Locale
  /**
   * default — list row on phones, picture above text from `sm` up (grids)
   * lead    — the featured post: picture and text side by side on desktop
   * row     — small picture left, text right (side lists)
   */
  variant?: 'default' | 'lead' | 'row'
  /** Prefix the meta line with the season when it is archived (off on a season's own page). */
  showSeason?: boolean
  /** `sizes` for the picture */
  size?: string
  className?: string
}

/**
 * The one way a post is previewed anywhere on the site: a single link with picture,
 * category sticker, meta line and title. No card shell, no "read more" label.
 */
export function PostTeaser({
  post,
  locale,
  variant = 'default',
  showSeason = true,
  size,
  className,
}: PostTeaserProps) {
  const { slug, title, publishedAt, heroImage } = post
  const category = getPrimaryCategory(post)
  const season = getPostSeason(post)
  const seasonLabel = showSeason && season?.archived ? season.title : null
  const excerpt = post.description || post.meta?.description || null
  const t = getDictionary(locale)
  const date = formatPostDate(locale, publishedAt)
  const meta = [seasonLabel, t.posts.readingTimeShort(getReadingTimeMinutes(post.content)), date]
    .filter(Boolean)
    .join(' · ')
  const stickerColor = STICKER_COLORS[(category?.id ?? 0) % STICKER_COLORS.length]
  const isRow = variant === 'row'
  const isLead = variant === 'lead'
  const isDefault = variant === 'default'

  return (
    <article className={cn('fz-clipping', isDefault && 'max-sm:py-5', className)}>
      <Link
        href={slug ? routes.post(locale, slug) : routes.posts(locale)}
        className={cn(
          'group block',
          isRow && 'grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-6',
          isDefault &&
            'max-sm:grid max-sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] max-sm:items-center max-sm:gap-4',
          isLead && 'lg:grid lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-center lg:gap-14',
        )}
      >
        <PostHeroImage
          heroImage={heroImage}
          gradient={pickPostGradient(post.id)}
          className={cn('rounded-2xl', isDefault && 'max-sm:rounded-xl')}
          imageClassName="transition-transform duration-300 group-hover:scale-[1.03]"
          size={
            size ??
            (isLead
              ? '(max-width: 1023px) 100vw, 760px'
              : isRow
                ? '(max-width: 1023px) 40vw, 220px'
                : '(max-width: 639px) 40vw, (max-width: 1023px) 50vw, 420px')
          }
        >
          {category?.title && !isRow && (
            <Sticker
              color={stickerColor}
              rotate={-4}
              className={cn('absolute left-4 top-4 z-10', isDefault && 'max-sm:hidden')}
            >
              {category.title}
            </Sticker>
          )}
        </PostHeroImage>

        <div className={cn(isLead && 'mt-6 lg:mt-0', isDefault && 'sm:mt-5')}>
          <p className="meta">
            {isRow ? [seasonLabel, category?.title, date].filter(Boolean).join(' · ') : null}
            {isDefault && (
              <>
                <span className="sm:hidden">
                  {[seasonLabel, category?.title, date].filter(Boolean).join(' · ')}
                </span>
                <span className="max-sm:hidden">{meta}</span>
              </>
            )}
            {isLead && meta}
          </p>
          <h3
            className={cn(
              'mt-2 font-rajdhani font-bold uppercase leading-[1.08] tracking-tight text-cream transition-colors group-hover:text-orange',
              isLead
                ? 'text-3xl md:text-[2.5rem] lg:text-5xl lg:leading-[1]'
                : isRow
                  ? 'text-xl'
                  : 'text-lg sm:text-2xl',
            )}
          >
            <HighlightedText>{title || t.postTeaser.untitled}</HighlightedText>
          </h3>
          {excerpt && !isRow && (
            <p
              className={cn(
                'mt-3 leading-snug text-cream-dim',
                isLead ? 'line-clamp-3 max-w-[54ch] text-lg lg:mt-5' : 'line-clamp-2 text-[17px] max-sm:hidden',
              )}
            >
              <HighlightedText>{excerpt}</HighlightedText>
            </p>
          )}
        </div>
      </Link>
    </article>
  )
}
