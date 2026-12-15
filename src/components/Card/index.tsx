'use client'
import { cn } from '@/utilities/ui'
import useClickableCard from '@/utilities/useClickableCard'
import Link from 'next/link'
import React, { Fragment } from 'react'

import type { Post } from '@/payload-types'

import { pickPostGradient } from '@/components/PostTeaser'
import { PostHeroImage } from '@/components/PostHeroImage'
import { useDictionary, useLocale } from '@/i18n/client'
import { docPath, routes } from '@/i18n/paths'

export type CardPostData = Pick<
  Post,
  'slug' | 'categories' | 'meta' | 'title' | 'description' | 'heroImage'
>

export const Card: React.FC<{
  alignItems?: 'center'
  className?: string
  doc?: CardPostData
  relationTo?: 'posts'
  showCategories?: boolean
  title?: string
}> = (props) => {
  const { card, link } = useClickableCard({})
  const locale = useLocale()
  const t = useDictionary()
  const { className, doc, relationTo, showCategories, title: titleFromProps } = props

  const { slug, categories, meta, title, description: postDescription, heroImage } = doc || {}
  const excerpt = postDescription || meta?.description

  const hasCategories = categories && Array.isArray(categories) && categories.length > 0
  const titleToUse = titleFromProps || title
  const sanitizedDescription = excerpt?.replace(/\s/g, ' ')
  const href = docPath(locale, relationTo ?? 'posts', slug) ?? routes.posts(locale)

  return (
    <article
      className={cn(
        'fz-clipping group flex flex-col cursor-pointer',
        className,
      )}
      ref={card.ref}
    >
      <PostHeroImage
        heroImage={heroImage}
        gradient={pickPostGradient(slug ?? titleToUse ?? '')}
        size="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 420px"
        className="w-full rounded-2xl"
        imageClassName="transition-transform duration-300 group-hover:scale-[1.03]"
      />

      {/* Body */}
      <div className="mt-5 flex flex-col flex-1">
        {showCategories && hasCategories && (
          <div className="meta mb-2">
            {categories?.map((category, index) => {
              if (typeof category === 'object') {
                const { title: titleFromCategory } = category
                const categoryTitle = titleFromCategory || t.card.uncategorized
                const isLast = index === categories.length - 1
                return (
                  <Fragment key={index}>
                    {categoryTitle}
                    {!isLast && <Fragment>, &nbsp;</Fragment>}
                  </Fragment>
                )
              }
              return null
            })}
          </div>
        )}
        {titleToUse && (
          <h3 className="mb-2 font-rajdhani text-2xl font-bold uppercase leading-[1.08] tracking-tight text-cream transition-colors group-hover:text-orange">
            <Link href={href} ref={link.ref}>
              {titleToUse}
            </Link>
          </h3>
        )}
        {excerpt && (
          <p className="line-clamp-2 text-[17px] leading-snug text-cream-dim flex-1">{sanitizedDescription}</p>
        )}
      </div>
    </article>
  )
}
