import type { Metadata } from 'next'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import React, { cache } from 'react'
import type { Post } from '@/payload-types'
import { generateMeta } from '@/utilities/generateMeta'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import PageClient from './page.client'
import { FuzzArticleClient } from './FuzzArticleClient'
import RichText from '@/components/RichText'
import { publishedPostsWhere } from '@/utilities/publishedPosts'
import { currentPostsWhere, getPostSeason } from '@/utilities/seasons'
import { getSeasonPosts } from '@/utilities/getPostsFeed'
import { SkinFrame } from '@/archive/components/SkinFrame'
import { isLocale, type Locale } from '@/i18n/config'
import { findBySlug, getDocAlternates } from '@/i18n/cms'
import { SetLocaleAlternates } from '@/i18n/client'
import { routes } from '@/i18n/paths'
import { setRequestLocale } from '@/i18n/server'
import { getDictionary } from '@/i18n/dictionaries'
import { JsonLd } from '@/components/JsonLd'
import { getJsonLdContext } from '@/utilities/jsonLd/context'
import { postGraph } from '@/utilities/jsonLd/graph'

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) return []
  try {
    const payload = await getPayload({ config: configPromise })
    const posts = await payload.find({
      collection: 'posts',
      draft: false,
      limit: 1000,
      locale: params.locale,
      overrideAccess: false,
      pagination: false,
      select: { slug: true },
    })
    return posts.docs.filter(({ slug }) => slug).map(({ slug }) => ({ slug }))
  } catch (error) {
    return []
  }
}

type Args = { params: Promise<{ locale: string; slug?: string }> }

export default async function Page({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { locale: localeParam, slug = '' } = await paramsPromise
  const locale = setRequestLocale(localeParam)
  const decodedSlug = decodeURIComponent(slug)
  const url = routes.post(locale, decodedSlug)
  const { doc: post, redirectTo } = await queryPostBySlug({ locale, slug: decodedSlug })

  if (redirectTo) redirect(redirectTo)
  if (!post) return <PayloadRedirects url={url} legacyUrl={`/posts/${decodedSlug}`} />

  // Fetch related posts as full Post objects
  const relatedPostObjects: Post[] = (post.relatedPosts ?? [])
    .filter((p): p is Post => typeof p === 'object')

  // A post from a past edition is printed on cardboard, like the rest of the archive
  const season = getPostSeason(post)
  const archivedSeason = season?.archived ? season : null

  // Fetch recent posts for "related" fallback when none are set (from the same past edition)
  let recentPosts: Post[] = []
  if (relatedPostObjects.length === 0) {
    try {
      if (archivedSeason) {
        recentPosts = await getSeasonPosts(archivedSeason.id, locale, { limit: 3, exclude: post.id })
      } else {
        const payload = await getPayload({ config: configPromise })
        const result = await payload.find({
          collection: 'posts',
          depth: 1,
          limit: 3,
          locale,
          sort: '-publishedAt',
          overrideAccess: false,
          where: {
            and: [...(currentPostsWhere().and ?? []), { id: { not_equals: post.id } }],
          },
        })
        recentPosts = result.docs as Post[]
      }
    } catch (error) {
      recentPosts = []
    }
  }

  const alternates = await getDocAlternates('posts', post.id, draft)
  const dictionary = getDictionary(locale)
  const jsonLd = postGraph(await getJsonLdContext(locale), post, {
    path: alternates[locale] ?? url,
    labels: { home: dictionary.common.home, news: dictionary.common.news },
  })

  const content = (
    <>
      <PageClient />
      <JsonLd graph={jsonLd} />
      <SetLocaleAlternates alternates={alternates} />
      <PayloadRedirects disableNotFound url={url} />
      {draft && <LivePreviewListener />}
      <FuzzArticleClient
        post={post}
        body={<RichText data={post.content} enableGutter={false} enableProse={false} />}
        relatedPosts={relatedPostObjects.length > 0 ? relatedPostObjects : recentPosts}
      />
    </>
  )
  return archivedSeason ? <SkinFrame skin="archive">{content}</SkinFrame> : content
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale: localeParam, slug = '' } = await paramsPromise
  const locale = setRequestLocale(localeParam)
  const { isEnabled: draft } = await draftMode()
  const { doc: post } = await queryPostBySlug({ locale, slug: decodeURIComponent(slug) })
  const alternates = post ? await getDocAlternates('posts', post.id, draft) : undefined
  return generateMeta({ doc: post, collection: 'posts', locale, alternates })
}

const queryPostBySlug = cache(async ({ locale, slug }: { locale: Locale; slug: string }) => {
  const { isEnabled: draft } = await draftMode()
  try {
    return await findBySlug('posts', {
      locale,
      slug,
      draft,
      where: draft ? undefined : publishedPostsWhere(),
    })
  } catch (error) {
    return { doc: null }
  }
})
