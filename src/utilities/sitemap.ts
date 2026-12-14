import type { ISitemapField } from 'next-sitemap'
import config from '@payload-config'
import { getPayload } from 'payload'

import { defaultLocale, locales, type Locale } from '@/i18n/config'
import { docPath } from '@/i18n/paths'
import { getSiteLocales, primarySiteLocale } from '@/i18n/site'
import { editionPageOf, loadPageTree, pagePathOf, pagePathsOf } from '@/archive/pageTree'

export const getSiteURL = () =>
  (
    process.env.NEXT_PUBLIC_SERVER_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    'https://example.com'
  ).replace(/\/$/, '')

/**
 * One entry per enabled language, each listing every language version as `hreflang` alternates
 * (none on a single-language site).
 */
export const localizedEntries = (
  paths: Partial<Record<Locale, string>>,
  lastmod: string,
  siteLocales: readonly Locale[],
): ISitemapField[] => {
  const SITE_URL = getSiteURL()
  const enabled = siteLocales.filter((l) => paths[l])
  const main = primarySiteLocale(siteLocales)
  const alternateRefs =
    enabled.length < 2
      ? []
      : [
          ...enabled.map((l) => ({ href: `${SITE_URL}${paths[l]}`, hreflang: l, hrefIsAbsolute: true })),
          ...(paths[main]
            ? [{ href: `${SITE_URL}${paths[main]}`, hreflang: 'x-default', hrefIsAbsolute: true }]
            : []),
        ]
  return enabled.map((l) => ({ loc: `${SITE_URL}${paths[l]}`, lastmod, alternateRefs }))
}

/**
 * Sitemap entries for published pages/posts in every enabled language. Untranslated documents are listed
 * under their default-locale slug (that's where they're served).
 */
export const getCollectionSitemap = async (collection: 'pages' | 'posts'): Promise<ISitemapField[]> => {
  const payload = await getPayload({ config })
  const dateFallback = new Date().toISOString()
  const siteLocales = await getSiteLocales()

  let docs: { slug?: unknown; updatedAt?: string }[] = []
  try {
    const result = await payload.find({
      collection,
      overrideAccess: false,
      draft: false,
      depth: 0,
      limit: 1000,
      locale: 'all',
      pagination: false,
      where: { _status: { equals: 'published' } },
      select: { slug: true, updatedAt: true },
    })
    docs = result.docs as typeof docs
  } catch (error) {
    console.error(`Error fetching ${collection} for sitemap:`, error)
  }

  // Pages under a parent page are served at their nested URL.
  const tree = collection === 'pages' ? await loadPageTree() : null

  return docs.flatMap((doc) => {
    const node = tree?.get((doc as { id: number }).id)
    if (tree && node?.parent != null) {
      const nested = pagePathsOf(tree, node.id)
      return Object.keys(nested).length ? localizedEntries(nested, doc.updatedAt || dateFallback, siteLocales) : []
    }
    const slugs = (typeof doc.slug === 'object' && doc.slug ? doc.slug : { [defaultLocale]: doc.slug }) as Partial<
      Record<Locale, string | null>
    >
    const fallback = slugs[defaultLocale]
    if (!fallback) return []
    const isHome = collection === 'pages' && fallback === 'home'
    const paths = Object.fromEntries(
      locales.map((l) => [l, docPath(l, collection, isHome ? 'home' : slugs[l] || fallback)]),
    ) as Record<Locale, string>
    return localizedEntries(paths, doc.updatedAt || dateFallback, siteLocales)
  })
}

/** Album pages of the edition archive (albums with uploaded photos, under their edition page). */
export const getAlbumSitemap = async (): Promise<ISitemapField[]> => {
  const payload = await getPayload({ config })
  const siteLocales = await getSiteLocales()
  try {
    const [tree, { docs }] = await Promise.all([
      loadPageTree(),
      payload.find({
        collection: 'albums',
        overrideAccess: false,
        depth: 0,
        limit: 0,
        pagination: false,
        where: { and: [{ source: { equals: 'upload' } }, { hidden: { not_equals: true } }] },
        select: { slug: true, season: true, updatedAt: true },
      }),
    ])
    return docs.flatMap((album) => {
      const seasonId = typeof album.season === 'object' ? album.season?.id : album.season
      const page = seasonId ? editionPageOf(tree, seasonId) : null
      if (!page || !album.slug) return []
      const paths = Object.fromEntries(
        locales.flatMap((l) => {
          const base = pagePathOf(tree, page.id, l)
          return base ? [[l, `${base}/${encodeURIComponent(album.slug!)}`]] : []
        }),
      ) as Partial<Record<Locale, string>>
      return localizedEntries(paths, album.updatedAt, siteLocales)
    })
  } catch (error) {
    console.error('Error building the album sitemap:', error)
    return []
  }
}
