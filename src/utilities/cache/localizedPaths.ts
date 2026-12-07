import type { PayloadRequest } from 'payload'

import { defaultLocale, isLocale, locales, type Locale } from '@/i18n/config'
import { docPath, localizePath } from '@/i18n/paths'

type SlugCollection = 'pages' | 'posts'

/**
 * Public URLs of a page/post in every locale, for cache invalidation. Slugs are localized;
 * untranslated documents are served under the default-locale slug, so that one is included too.
 */
export const localizedDocPaths = async ({
  collection,
  id,
  req,
  extraSlugs = [],
}: {
  collection: SlugCollection
  id: number | string
  req: PayloadRequest
  /** Slugs that may have been public before this change (e.g. `previousDoc.slug`). */
  extraSlugs?: (string | null | undefined)[]
}): Promise<string[]> => {
  let slugs: Partial<Record<Locale, string | null>> = {}
  try {
    const doc = (await req.payload.findByID({
      collection,
      id,
      depth: 0,
      draft: false,
      locale: 'all',
      overrideAccess: true,
      disableErrors: true,
      select: { slug: true },
      req,
    })) as { slug?: Partial<Record<Locale, string | null>> | string | null } | null
    if (doc?.slug && typeof doc.slug === 'object') slugs = doc.slug
    else if (typeof doc?.slug === 'string') slugs = { [defaultLocale]: doc.slug }
  } catch {
    // Deleted documents: fall back to the slugs we were given.
  }

  const candidates = [
    ...Object.values(slugs),
    ...extraSlugs,
  ].filter((s): s is string => Boolean(s))

  const paths = new Set<string>()
  for (const locale of locales) {
    for (const slug of candidates) {
      const path = docPath(locale, collection, slug)
      if (path) paths.add(path)
    }
  }
  return [...paths]
}

/** `/posts` → `['/pl/posts', '/en/posts']`. */
export const inAllLocales = (path: string): string[] => locales.map((l) => localizePath(l, path))

/** Adds locale-prefixed variants of a site path that has no locale prefix. */
export const withLocaleVariants = (path: string): string[] => {
  const first = path.split('/')[1]
  return isLocale(first) ? [path] : [path, ...inAllLocales(path)]
}
