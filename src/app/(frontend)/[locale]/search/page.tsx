import type { Metadata } from 'next/types'

import { CollectionArchive } from '@/components/CollectionArchive'
import configPromise from '@payload-config'
import { getPayload, type Where } from 'payload'
import React from 'react'
import { Search } from '@/search/Component'
import PageClient from './page.client'
import { CardPostData } from '@/components/Card'
import { ThemeDecor } from '@/themes/decor'
import { getDictionary } from '@/i18n/dictionaries'
import { setRequestLocale } from '@/i18n/server'
import { defaultLocale, ogLocales } from '@/i18n/config'
import { routes } from '@/i18n/paths'
import { getListingMeta } from '@/utilities/listingMeta'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getSiteOgImageUrl } from '@/utilities/og/url'

// Results depend on `?q=`, so this route must render per request. Without this it inherits ISR
// from the locale layout's generateStaticParams, and reading searchParams there throws
// DYNAMIC_SERVER_USAGE (500 in production).
export const dynamic = 'force-dynamic'

type Args = {
  params: Promise<{ locale: string }>
  searchParams: Promise<{
    q: string
  }>
}
export default async function Page({ params, searchParams: searchParamsPromise }: Args) {
  const locale = setRequestLocale((await params).locale)
  const t = getDictionary(locale)
  const { q: query } = await searchParamsPromise
  let posts: any = { docs: [], totalDocs: 0 }
  try {
    const payload = await getPayload({ config: configPromise })
    const matchWhere: Where | undefined = query
      ? {
          or: [
            { title: { like: query } },
            { 'meta.description': { like: query } },
            { 'meta.title': { like: query } },
            { slug: { like: query } },
          ],
        }
      : undefined

    // Queries on localized fields don't use fallbacks: also match the default-locale text, so
    // posts that aren't translated yet are still found (and shown with fallback content).
    let where = matchWhere
    if (matchWhere && locale !== defaultLocale) {
      const ids = new Set<number | string>()
      for (const searchLocale of [locale, defaultLocale]) {
        const { docs } = await payload.find({
          collection: 'search',
          depth: 0,
          limit: 50,
          locale: searchLocale,
          pagination: false,
          select: { title: true },
          where: matchWhere,
        })
        docs.forEach((doc) => ids.add(doc.id))
      }
      where = { id: { in: [...ids] } }
    }

    posts = await payload.find({
      collection: 'search',
      depth: 1,
      limit: 12,
      locale,
      select: {
        title: true,
        slug: true,
        categories: true,
        meta: true,
        doc: true,
      },
      // pagination: false reduces overhead if you don't need totalDocs
      pagination: false,
      ...(where ? { where } : {}),
    })

    // Cards show the post's hero image, which the search index doesn't store: read it from the
    // posts themselves, so it's always the current one.
    const postIds = posts.docs
      .map((doc: { doc?: { value?: number | string | { id: number | string } } }) =>
        typeof doc.doc?.value === 'object' ? doc.doc.value.id : doc.doc?.value,
      )
      .filter(Boolean)
    if (postIds.length) {
      const { docs: heroes } = await payload.find({
        collection: 'posts',
        depth: 1,
        limit: postIds.length,
        locale,
        pagination: false,
        select: { heroImage: true },
        where: { id: { in: postIds } },
      })
      const heroById = new Map(heroes.map((post) => [String(post.id), post.heroImage]))
      posts.docs = posts.docs.map((doc: { doc?: { value?: unknown } }) => {
        const value = doc.doc?.value as number | string | { id: number | string } | undefined
        const id = typeof value === 'object' ? value.id : value
        return { ...doc, heroImage: heroById.get(String(id)) ?? null }
      })
    }
  } catch (error) {
    console.error('Error fetching search results for build:', error)
  }

  return (
    <>
      <PageClient />
      <section className="relative isolate overflow-hidden bg-brand-glow border-b border-veil/10">
        <ThemeDecor slot="hero" />
        <div className="container pt-below-header pb-14">
          <h1 className="h-section">
            {t.searchPage.titleLead}
            <span className="text-orange">{t.searchPage.titleAccent}</span>
          </h1>
          <div className="mt-8 max-w-[40rem]">
            <Search />
          </div>
        </div>
      </section>

      <div className="py-16 pb-24">
        {posts.totalDocs > 0 ? (
          <CollectionArchive posts={posts.docs as CardPostData[]} />
        ) : (
          <div className="container">
            <p className="h-item">{t.searchPage.noResults}</p>
            <p className="mt-3 text-cream-dim">{t.searchPage.tryAnother}</p>
          </div>
        )}
      </div>
    </>
  )
}

export async function generateMetadata({ params }: Pick<Args, 'params'>): Promise<Metadata> {
  const locale = setRequestLocale((await params).locale)
  const custom = await getListingMeta('search', locale)
  const title = custom.title ?? `${getDictionary(locale).common.search} · Fuzzler`
  const description = custom.description ?? undefined

  return {
    title,
    description,
    openGraph: mergeOpenGraph({
      title,
      ...(description ? { description } : {}),
      locale: ogLocales[locale],
      url: routes.search(locale),
      images: [{ url: custom.imageUrl ?? getSiteOgImageUrl(locale) }],
    }),
    // Search result pages stay out of search engines, whatever the settings.
    robots: { index: false, follow: true },
  }
}
