import type { Metadata } from 'next/types'

import React from 'react'
import { notFound, redirect } from 'next/navigation'
import { getPostsFeed, POSTS_PER_PAGE } from '@/utilities/getPostsFeed'
import { currentPostsWhere } from '@/utilities/seasons'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { FuzzNewsClient } from '../../FuzzNewsClient'
import { isLocale, locales, ogLocales } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { routes } from '@/i18n/paths'
import { setRequestLocale } from '@/i18n/server'
import { localeAlternates } from '@/utilities/generateMeta'
import { getListingMeta } from '@/utilities/listingMeta'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getPostsListOgImageUrl } from '@/utilities/og/url'
import { getSiteLocales } from '@/i18n/site'

export const revalidate = 600

type Args = {
  params: Promise<{
    locale: string
    pageNumber: string
  }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { locale: localeParam, pageNumber } = await paramsPromise
  const locale = setRequestLocale(localeParam)
  const page = Number(pageNumber)

  if (!Number.isInteger(page) || page < 1) notFound()
  if (page === 1) redirect(routes.posts(locale))

  const feed = await getPostsFeed(page, locale).catch((error) => {
    console.error('Error fetching posts for pagination:', error)
    return null
  })
  if (!feed || page > feed.totalPages) notFound()

  return <FuzzNewsClient {...feed} />
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale: localeParam, pageNumber } = await paramsPromise
  const locale = setRequestLocale(localeParam)
  const page = Number(pageNumber) || 1
  const t = getDictionary(locale)
  const custom = await getListingMeta('posts', locale)
  const title = custom.title
    ? `${custom.title} — ${t.posts.pageTitle(page)}`
    : `FuzzNews — ${t.posts.pageTitle(page)} | Fuzzler`
  const description = custom.description ?? t.meta.postsDescription
  return {
    title,
    description,
    openGraph: mergeOpenGraph({
      title,
      description,
      locale: ogLocales[locale],
      url: routes.postsPage(locale, page),
      images: [{ url: custom.imageUrl ?? getPostsListOgImageUrl(locale) }],
    }),
    alternates: localeAlternates(
      locale,
      Object.fromEntries(locales.map((l) => [l, routes.postsPage(l, page)])),
      await getSiteLocales(),
    ),
  }
}

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) return []
  try {
    const payload = await getPayload({ config: configPromise })
    const { totalDocs } = await payload.count({
      collection: 'posts',
      overrideAccess: false,
      where: currentPostsWhere(),
    })

    // The newest post is the lead on page 1 and not part of the paged list.
    const totalPages = Math.ceil(Math.max(0, totalDocs - 1) / POSTS_PER_PAGE)
    const pages: { pageNumber: string }[] = []
    for (let i = 2; i <= totalPages; i++) pages.push({ pageNumber: String(i) })
    return pages
  } catch {
    return []
  }
}
