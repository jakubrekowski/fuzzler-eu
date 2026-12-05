import React from 'react'
import Link from 'next/link'
import type { Post } from '@/payload-types'
import { cn } from '@/utilities/ui'
import { HighlightedText } from '@/components/HighlightedText'
import { PostHeroImage } from '@/components/PostHeroImage'
import { Sticker } from '@/components/ui/sticker'
import { getPrimaryCategory } from '@/utilities/categoryBadge'
import { formatReadingTimeShortPl, getReadingTimeMinutes } from '@/utilities/readingTime'

/** Brand gradients behind post pictures (and the fallback when a post has none). */
const GRADIENTS = [
  'from-[#4B0082] to-[#F84949]',
  'from-orange to-[#F84949]',
  'from-[#79E69C] to-[#4B0082]',
  'from-[#2A0049] to-orange',
  'from-[#F84949] to-[#2A0049]',
  'from-orange to-[#79E69C]',
]

export const pickPostGradient = (seed: string | number): string => {
  const hash = String(seed)
    .split('')
    .reduce((a, c) => a + c.charCodeAt(0), 0)
  return GRADIENTS[Math.abs(hash) % GRADIENTS.length]!
}

const STICKER_COLORS = ['orange', 'green', 'white'] as const

export const formatPostDate = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString('pl-PL', { day: '2-digit', month: '2-digit', year: 'numeric' })
    : ''

type PostTeaserProps = {
  post: Post
  /**
   * default — picture above text (grids)
   * lead    — large picture, bigger title (the featured post)
   * row     — small picture left, text right (side lists, related posts)
   */
  variant?: 'default' | 'lead' | 'row'
  /** `sizes` for the picture */
  size?: string
  className?: string
}

/**
 * The one way a post is previewed anywhere on the site: a single link with picture,
 * category sticker, meta line and title. No card shell, no "read more" label.
 */
export function PostTeaser({ post, variant = 'default', size, className }: PostTeaserProps) {
  const { slug, title, publishedAt, heroImage } = post
  const category = getPrimaryCategory(post)
  const excerpt = post.description || post.meta?.description || null
  const meta = [formatReadingTimeShortPl(getReadingTimeMinutes(post.content)), formatPostDate(publishedAt)]
    .filter(Boolean)
    .join(' · ')
  const stickerColor = STICKER_COLORS[(category?.id ?? 0) % STICKER_COLORS.length]
  const isRow = variant === 'row'
  const isLead = variant === 'lead'

  return (
    <article className={className}>
      <Link
        href={`/posts/${slug}`}
        className={cn('group block', isRow && 'grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-6')}
      >
        <PostHeroImage
          heroImage={heroImage}
          gradient={pickPostGradient(post.id)}
          className="rounded-2xl"
          imageClassName="transition-transform duration-300 group-hover:scale-[1.03]"
          size={
            size ??
            (isLead
              ? '(max-width: 1023px) 100vw, 720px'
              : isRow
                ? '(max-width: 1023px) 40vw, 220px'
                : '(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 420px')
          }
        >
          {category?.title && !isRow && (
            <Sticker color={stickerColor} rotate={-4} className="absolute left-4 top-4 z-10">
              {category.title}
            </Sticker>
          )}
        </PostHeroImage>

        <div className={cn(!isRow && (isLead ? 'mt-6' : 'mt-5'))}>
          <p className="meta">
            {isRow
              ? [category?.title, formatPostDate(publishedAt)].filter(Boolean).join(' · ')
              : meta}
          </p>
          <h3
            className={cn(
              'mt-2 font-rajdhani font-bold uppercase leading-[1.08] tracking-tight text-cream transition-colors group-hover:text-orange',
              isLead ? 'text-3xl md:text-[2.5rem]' : isRow ? 'text-xl' : 'text-2xl',
            )}
          >
            <HighlightedText>{title || 'Bez tytułu'}</HighlightedText>
          </h3>
          {excerpt && !isRow && (
            <p
              className={cn(
                'mt-3 leading-snug text-cream-dim',
                isLead ? 'line-clamp-3 max-w-[54ch] text-lg' : 'line-clamp-2 text-[17px]',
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
