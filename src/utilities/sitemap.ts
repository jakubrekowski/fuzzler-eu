import type { ISitemapField } from 'next-sitemap'
import config from '@payload-config'
import { getPayload } from 'payload'

import { defaultLocale, locales, type Locale } from '@/i18n/config'
import { docPath } from '@/i18n/paths'
import { getSiteLocales, primarySiteLocale } from '@/i18n/site'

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

  return docs.flatMap((doc) => {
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
