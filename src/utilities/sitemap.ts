import type { ISitemapField } from 'next-sitemap'
import config from '@payload-config'
import { getPayload } from 'payload'

import { defaultLocale, locales, type Locale } from '@/i18n/config'
import { docPath } from '@/i18n/paths'

export const getSiteURL = () =>
  (
    process.env.NEXT_PUBLIC_SERVER_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    'https://example.com'
  ).replace(/\/$/, '')

/** One entry per locale, each listing every language version as `hreflang` alternates. */
export const localizedEntries = (
  paths: Partial<Record<Locale, string>>,
  lastmod: string,
): ISitemapField[] => {
  const SITE_URL = getSiteURL()
  const alternateRefs = [
    ...locales
      .filter((l) => paths[l])
      .map((l) => ({ href: `${SITE_URL}${paths[l]}`, hreflang: l, hrefIsAbsolute: true })),
    ...(paths[defaultLocale]
      ? [{ href: `${SITE_URL}${paths[defaultLocale]}`, hreflang: 'x-default', hrefIsAbsolute: true }]
      : []),
  ]
  return locales
    .filter((l) => paths[l])
    .map((l) => ({ loc: `${SITE_URL}${paths[l]}`, lastmod, alternateRefs }))
}

/**
 * Sitemap entries for published pages/posts in every language. Untranslated documents are listed
 * under their default-locale slug (that's where they're served).
 */
export const getCollectionSitemap = async (collection: 'pages' | 'posts'): Promise<ISitemapField[]> => {
  const payload = await getPayload({ config })
  const dateFallback = new Date().toISOString()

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
    return localizedEntries(paths, doc.updatedAt || dateFallback)
  })
}
