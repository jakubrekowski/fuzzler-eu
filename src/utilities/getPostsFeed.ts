import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Category, Post } from '@/payload-types'
import { defaultLocale, type Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { formatDate } from '@/i18n/format'
import { currentPostsWhere, seasonPostsWhere } from './seasons'

export const POSTS_PER_PAGE = 9

const teaserSelect = {
  title: true,
  slug: true,
  categories: true,
  season: true,
  description: true,
  content: true,
  meta: true,
  publishedAt: true,
  heroImage: true,
} as const

export type ArchivedSeasonSummary = {
  id: number
  title: string
  slug: string
  /** e.g. "wrzesień 2025 – czerwiec 2026" */
  range: string
  count: number
}

export type PostsFeed = {
  lead: Post | null
  posts: Post[]
  categories: Category[]
  archivedSeasons: ArchivedSeasonSummary[]
  /** Current-season posts, the lead included. */
  totalDocs: number
  totalPages: number
  page: number
}

/**
 * The /posts feed: the newest current post as the lead, then `POSTS_PER_PAGE` posts per page
 * without it, plus the archived seasons. Posts from archived seasons never appear here.
 */
export const getPostsFeed = async (
  page = 1,
  locale: Locale = defaultLocale,
): Promise<PostsFeed> => {
  const payload = await getPayload({ config: configPromise })

  const leadResult = await payload.find({
    collection: 'posts',
    depth: 1,
    limit: 1,
    locale,
    sort: '-publishedAt',
    overrideAccess: false,
    where: currentPostsWhere(),
    select: teaserSelect,
  })
  const lead = (leadResult.docs[0] as Post | undefined) ?? null

  const [postsResult, categoriesResult, archivedSeasons] = await Promise.all([
    payload.find({
      collection: 'posts',
      depth: 1,
      limit: POSTS_PER_PAGE,
      locale,
      page,
      sort: '-publishedAt',
      overrideAccess: false,
      where: currentPostsWhere(lead ? [{ id: { not_equals: lead.id } }] : []),
      select: teaserSelect,
    }),
    payload.find({ collection: 'categories', depth: 0, limit: 50, locale }),
    getArchivedSeasons(locale),
  ])

  return {
    lead,
    posts: postsResult.docs as Post[],
    categories: categoriesResult.docs,
    archivedSeasons,
    totalDocs: postsResult.totalDocs + (lead ? 1 : 0),
    totalPages: Math.max(1, postsResult.totalPages),
    page: postsResult.page ?? page,
  }
}

/** Archived seasons that have posts, newest first. */
export const getArchivedSeasons = async (
  locale: Locale = defaultLocale,
): Promise<ArchivedSeasonSummary[]> => {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'seasons',
    depth: 0,
    limit: 50,
    locale,
    sort: '-startDate',
    where: { archived: { equals: true } },
  })
  const seasons = await Promise.all(
    docs.map(async (s) => ({
      id: s.id,
      title: s.title,
      slug: s.slug,
      range: formatSeasonRange(s, locale),
      count: (
        await payload.count({ collection: 'posts', overrideAccess: false, where: seasonPostsWhere(s.id) })
      ).totalDocs,
    })),
  )
  return seasons.filter((s) => s.count > 0)
}

export const getSeasonFeed = async (slug: string, locale: Locale = defaultLocale) => {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'seasons',
    depth: 0,
    limit: 1,
    locale,
    where: { slug: { equals: slug } },
  })
  const season = docs[0]
  if (!season) return null

  return { season, posts: await getSeasonPosts(season.id, locale) }
}

/** Every published post of a season, newest first. */
export const getSeasonPosts = async (
  seasonId: number,
  locale: Locale = defaultLocale,
  { limit = 0, exclude }: { limit?: number; exclude?: number } = {},
): Promise<Post[]> => {
  const payload = await getPayload({ config: configPromise })
  const where = seasonPostsWhere(seasonId)
  const { docs } = await payload.find({
    collection: 'posts',
    depth: 1,
    limit,
    locale,
    pagination: false,
    sort: '-publishedAt',
    overrideAccess: false,
    where: exclude ? { and: [where, { id: { not_equals: exclude } }] } : where,
    select: teaserSelect,
  })
  return docs as Post[]
}

/** "4 września 2025 – 3 lipca 2026"; a full date keeps the month in the right case after "do"/"od". */
export const formatSeasonRange = (
  s: { startDate?: string | null; endDate?: string | null },
  locale: Locale = defaultLocale,
) => {
  const t = getDictionary(locale).seasons
  const fmt = (iso: string) =>
    formatDate(locale, iso, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Europe/Warsaw',
    })
  if (s.startDate && s.endDate) return `${fmt(s.startDate)} – ${fmt(s.endDate)}`
  if (s.endDate) return t.until(fmt(s.endDate))
  if (s.startDate) return t.since(fmt(s.startDate))
  return ''
}
