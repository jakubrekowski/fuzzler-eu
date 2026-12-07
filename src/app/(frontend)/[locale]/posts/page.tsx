import type { Metadata } from 'next/types'

import React from 'react'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getPostsListOgImageUrl } from '@/utilities/og/url'
import { getPostsFeed, type PostsFeed } from '@/utilities/getPostsFeed'
import { localeAlternates } from '@/utilities/generateMeta'
import { getListingMeta } from '@/utilities/listingMeta'
import { getSiteLocales } from '@/i18n/site'
import { locales, ogLocales } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { routes } from '@/i18n/paths'
import { setRequestLocale } from '@/i18n/server'
import { FuzzNewsClient } from './FuzzNewsClient'
import { JsonLd } from '@/components/JsonLd'
import { getJsonLdContext } from '@/utilities/jsonLd/context'
import { collectionPageGraph } from '@/utilities/jsonLd/graph'

export const dynamic = 'force-static'
export const revalidate = 600

type Args = { params: Promise<{ locale: string }> }

export default async function Page({ params }: Args) {
  const locale = setRequestLocale((await params).locale)
  let feed: PostsFeed = {
    lead: null,
    posts: [],
    categories: [],
    archivedSeasons: [],
    totalDocs: 0,
    totalPages: 1,
    page: 1,
  }

  try {
    feed = await getPostsFeed(1, locale)
  } catch (error) {
    console.error('Error fetching posts for build:', error)
  }

  const dictionary = getDictionary(locale)
  const jsonLd = collectionPageGraph(await getJsonLdContext(locale), {
    path: routes.posts(locale),
    name: 'FuzzNews — Fuzzler',
    description: dictionary.meta.postsDescription,
    crumbs: [
      { name: dictionary.common.home, path: routes.home(locale) },
      { name: dictionary.common.news, path: routes.posts(locale) },
    ],
  })

  return (
    <>
      <JsonLd graph={jsonLd} />
      <FuzzNewsClient {...feed} />
    </>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const locale = setRequestLocale((await params).locale)
  const custom = await getListingMeta('posts', locale)
  const title = custom.title ?? 'FuzzNews — Fuzzler'
  const description = custom.description ?? getDictionary(locale).meta.postsDescription

  return {
    title,
    description,
    alternates: localeAlternates(
      locale,
      Object.fromEntries(locales.map((l) => [l, routes.posts(l)])),
      await getSiteLocales(),
    ),
    openGraph: mergeOpenGraph({
      title,
      description,
      locale: ogLocales[locale],
      url: routes.posts(locale),
      images: [{ url: custom.imageUrl ?? getPostsListOgImageUrl(locale) }],
    }),
  }
}
