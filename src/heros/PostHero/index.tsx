import React from 'react'

import type { Post } from '@/payload-types'

import { Media } from '@/components/Media'
import { formatAuthors } from '@/utilities/formatAuthors'
import { Badge } from '@/components/ui/badge'
import { HighlightedText } from '@/components/HighlightedText'
import { ThemeDecor } from '@/themes/decor'
import { formatDate } from '@/i18n/format'
import { getRequestLocale, getServerDictionary } from '@/i18n/server'

export const PostHero: React.FC<{
  post: Post
}> = ({ post }) => {
  const { categories, heroImage, populatedAuthors, publishedAt, title } = post

  const locale = getRequestLocale()
  const t = getServerDictionary().postHero

  const hasAuthors =
    populatedAuthors && populatedAuthors.length > 0 && formatAuthors(populatedAuthors, locale) !== ''

  return (
    <div className="isolate relative bg-brand-glow font-rajdhani text-cream overflow-hidden py-24 lg:py-32 border-b border-veil/10">
        <ThemeDecor slot="hero" />

      <div className="container z-10 relative lg:grid lg:grid-cols-[1.2fr_1fr] gap-16 items-center">
        <div>
          <div className="flex flex-wrap gap-3 mb-6">
            {categories?.map((category, index) => {
              if (typeof category === 'object' && category !== null) {
                return (
                  <Badge key={index} variant="outline" className="text-orange border-orange/30">
                    <HighlightedText>{category.title || t.untitledCategory}</HighlightedText>
                  </Badge>
                )
              }
              return null
            })}
          </div>

          <h1 className="text-[clamp(40px,6vw,72px)] font-bold uppercase leading-[0.95] tracking-tight mb-8">
            <HighlightedText>{title}</HighlightedText>
          </h1>

          <div className="flex flex-wrap gap-8 text-cream-dim text-sm uppercase tracking-widest font-semibold border-t border-veil/5 pt-8">
            {hasAuthors && (
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] text-orange opacity-80">{t.writtenBy}</span>
                <span className="text-cream">{formatAuthors(populatedAuthors, locale)}</span>
              </div>
            )}
            {publishedAt && (
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] text-orange opacity-80">{t.published}</span>
                <time dateTime={publishedAt} className="text-cream">
                  {formatDate(locale, publishedAt)}
                </time>
              </div>
            )}
          </div>
        </div>

        {heroImage && typeof heroImage !== 'string' && (
          <div className="relative">
            <div className="relative z-10 rounded-2xl overflow-hidden aspect-[4/3]">
              <Media
                fill
                imgClassName="object-cover"
                mediaSize="large"
                priority
                resource={heroImage}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-graphite-dark/60 via-transparent to-transparent pointer-events-none" />
            </div>
            {/* Glass decoration */}
          </div>
        )}
      </div>
    </div>
  )
}
