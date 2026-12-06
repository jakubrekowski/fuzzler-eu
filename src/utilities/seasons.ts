import type { PayloadRequest, Where } from 'payload'

import type { Post, Season } from '@/payload-types'
import { publishedPostsWhere } from './publishedPosts'

const TIME_ZONE = 'Europe/Warsaw'

/** UTC offset of Warsaw on a given day, in minutes (60 in winter, 120 in summer). */
const warsawOffsetMinutes = (day: string): number => {
  const name = new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, timeZoneName: 'shortOffset' })
    .formatToParts(new Date(`${day}T12:00:00Z`))
    .find((p) => p.type === 'timeZoneName')?.value
  const match = name?.match(/GMT([+-]\d+)/)
  return match ? Number(match[1]) * 60 : 60
}

/** Start or end of the Warsaw calendar day that `iso` falls on, as an ISO string. */
const warsawDayEdge = (iso: string, edge: 'start' | 'end'): string => {
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(new Date(iso))
  const local = Date.parse(`${day}T${edge === 'start' ? '00:00:00.000' : '23:59:59.999'}Z`)
  return new Date(local - warsawOffsetMinutes(day) * 60_000).toISOString()
}

type SeasonRange = Pick<Season, 'startDate' | 'endDate'>

/** `publishedAt` conditions for posts inside a season (both ends inclusive, whole days). */
export const seasonDateWhere = ({ startDate, endDate }: SeasonRange): Where[] => [
  ...(startDate ? [{ publishedAt: { greater_than_equal: warsawDayEdge(startDate, 'start') } }] : []),
  ...(endDate ? [{ publishedAt: { less_than_equal: warsawDayEdge(endDate, 'end') } }] : []),
]

export const isInSeason = (season: SeasonRange, publishedAt: string): boolean => {
  const t = Date.parse(publishedAt)
  if (season.startDate && t < Date.parse(warsawDayEdge(season.startDate, 'start'))) return false
  if (season.endDate && t > Date.parse(warsawDayEdge(season.endDate, 'end'))) return false
  return true
}

/** The season whose range holds `publishedAt` (the one starting latest wins on overlap). */
export const findSeasonFor = async (
  publishedAt: string,
  req: PayloadRequest,
): Promise<Season | null> => {
  const { docs } = await req.payload.find({
    collection: 'seasons',
    depth: 0,
    limit: 100,
    pagination: false,
    sort: '-startDate',
    req,
  })
  return docs.find((s) => isInSeason(s, publishedAt)) ?? null
}

/** Public feed: published posts that are not in an archived season. */
export const currentPostsWhere = (extra: Where[] = []): Where => ({
  and: [
    ...(publishedPostsWhere().and ?? []),
    { or: [{ season: { exists: false } }, { 'season.archived': { not_equals: true } }] },
    ...extra,
  ],
})

/** Public feed of one season. */
export const seasonPostsWhere = (seasonId: number): Where => ({
  and: [...(publishedPostsWhere().and ?? []), { season: { equals: seasonId } }],
})

export const getPostSeason = (post: Pick<Post, 'season'>): Season | null =>
  post.season && typeof post.season === 'object' ? post.season : null
