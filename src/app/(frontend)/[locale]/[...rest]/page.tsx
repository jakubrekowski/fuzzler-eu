import type { Metadata } from 'next'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import { notFound, permanentRedirect, redirect } from 'next/navigation'
import React, { cache } from 'react'

import type { Locale } from '@/i18n/config'
import { locales } from '@/i18n/config'
import { getDocAlternates } from '@/i18n/cms'
import { setRequestLocale } from '@/i18n/server'
import { getSiteLocales } from '@/i18n/site'
import { generateMeta, localeAlternates } from '@/utilities/generateMeta'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import {
  chainOf,
  findPageByPath,
  getPageTree,
  nodeTitle,
  pagePathOf,
  skinOf,
  type PageTree,
} from '@/archive/pageTree'
import { albumPath, PAGE_SEGMENT } from '@/archive/albumPaths'
import { getAlbumPage } from '@/archive/data'
import { seasonName } from '@/archive/format'
import { AlbumView } from '@/archive/components/AlbumView'
import { PageView } from '../PageView'

// Same caching as flat pages: rendered on first visit, refreshed on edits (archive + page hooks).
export const revalidate = 600

type Args = { params: Promise<{ locale: string; rest: string[] }> }

type Resolved =
  | { kind: 'page'; id: number; url: string }
  | { kind: 'album'; editionId: number; seasonId: number; slug: string; page: number; editionPath: string }
  | { kind: 'redirect'; to: string }

/**
 * `/<locale>/a/b` → page `b` under page `a`;
 * `/<locale>/<edition page path>/<album>[/strona/<n>]` → album of that edition.
 */
const resolve = (tree: PageTree, locale: Locale, rest: string[]): Resolved | null => {
  const segments = rest.map((s) => decodeURIComponent(s))
  const page = findPageByPath(tree, locale, segments)
  if (page) {
    if (page.redirectTo) return { kind: 'redirect', to: page.redirectTo }
    return { kind: 'page', id: page.id, url: pagePathOf(tree, page.id, locale) ?? `/${locale}/${rest.join('/')}` }
  }

  let pageNo = 1
  let albumSeg = segments
  const n = segments.length
  if (n >= 4 && segments[n - 2] === PAGE_SEGMENT && /^\d+$/.test(segments[n - 1])) {
    pageNo = Number(segments[n - 1])
    albumSeg = segments.slice(0, -2)
  }
  if (albumSeg.length < 2) return null
  const slug = albumSeg[albumSeg.length - 1]
  const parent = findPageByPath(tree, locale, albumSeg.slice(0, -1))
  if (!parent) return null
  const node = tree.get(parent.id)
  const editionPath = pagePathOf(tree, parent.id, locale)
  if (!node?.edition || !editionPath) return null
  if (parent.redirectTo) return { kind: 'redirect', to: albumPath(editionPath, slug, pageNo) }
  return { kind: 'album', editionId: node.id, seasonId: node.edition, slug, page: pageNo, editionPath }
}

const resolveRequest = cache(async (localeParam: string, rest: string[]) => {
  const locale = setRequestLocale(localeParam)
  const { isEnabled: draft } = await draftMode()
  const tree = await getPageTree(draft)
  return { locale, draft, tree, resolved: resolve(tree, locale, rest) }
})

const getPage = cache(async (id: number, locale: Locale, draft: boolean) => {
  const payload = await getPayload({ config: configPromise })
  return payload.findByID({
    collection: 'pages',
    id,
    draft,
    locale,
    overrideAccess: draft,
    disableErrors: true,
  })
})

const getSeason = cache(async (id: number, locale: Locale) => {
  const payload = await getPayload({ config: configPromise })
  return payload.findByID({ collection: 'seasons', id, locale, depth: 0, joins: false, disableErrors: true })
})

export default async function NestedRoute({ params }: Args) {
  const { locale: localeParam, rest } = await params
  const { locale, draft, tree, resolved } = await resolveRequest(localeParam, rest)
  if (!resolved) notFound()
  if (resolved.kind === 'redirect') redirect(resolved.to)

  if (resolved.kind === 'page') {
    const page = await getPage(resolved.id, locale, draft)
    if (!page) notFound()
    const alternates = await getDocAlternates('pages', page.id, draft)
    return (
      <PageView alternates={alternates} draft={draft} isHome={false} locale={locale} page={page} url={resolved.url} />
    )
  }

  const data = await getAlbumPage(resolved.seasonId, resolved.slug, resolved.page, locale)
  const season = await getSeason(resolved.seasonId, locale)
  if (!data || !season) notFound()
  if (resolved.page > data.totalPages) notFound()
  // `/strona/1` is the album itself.
  if (resolved.page === 1 && rest.includes(PAGE_SEGMENT)) {
    permanentRedirect(albumPath(resolved.editionPath, resolved.slug))
  }

  const crumbs = chainOf(tree, resolved.editionId).map((n) => ({
    name: nodeTitle(n, locale),
    path: pagePathOf(tree, n.id, locale) ?? '',
  }))

  return (
    <AlbumView
      crumbs={crumbs}
      data={data}
      editionPath={resolved.editionPath}
      locale={locale}
      season={season}
      skin={skinOf(tree, resolved.editionId)}
    />
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale: localeParam, rest } = await params
  const { locale, draft, tree, resolved } = await resolveRequest(localeParam, rest)
  if (!resolved || resolved.kind === 'redirect') return {}

  if (resolved.kind === 'page') {
    const page = await getPage(resolved.id, locale, draft)
    if (!page) return {}
    const alternates = await getDocAlternates('pages', page.id, draft)
    return generateMeta({ doc: page, collection: 'pages', locale, alternates })
  }

  const data = await getAlbumPage(resolved.seasonId, resolved.slug, resolved.page, locale)
  const season = await getSeason(resolved.seasonId, locale)
  if (!data || !season) return {}
  const paths = Object.fromEntries(
    locales.flatMap((l) => {
      const p = pagePathOf(tree, resolved.editionId, l)
      return p ? [[l, albumPath(p, resolved.slug, resolved.page)]] : []
    }),
  ) as Partial<Record<Locale, string>>
  const pageSuffix = resolved.page > 1 ? ` (${resolved.page})` : ''
  const title = `${data.album.title}${pageSuffix} · ${seasonName(season, locale)} | Fuzzler`
  const description =
    data.album.description ||
    [seasonName(season, locale), season.location, `${data.totalPhotos}`].filter(Boolean).join(' · ')
  const cover = data.photos[0]
  const og = cover?.sizes?.large?.url ?? cover?.url

  return {
    title,
    description,
    alternates: localeAlternates(locale, paths, await getSiteLocales()),
    openGraph: mergeOpenGraph({
      title,
      description,
      url: paths[locale],
      ...(og ? { images: [{ url: getMediaUrl(og, cover?.updatedAt) }] } : {}),
    }),
  }
}
