import { defaultLocale, isLocale, type Locale } from './config'

/**
 * URL builders for the localized frontend. Every public route lives under `/<locale>`.
 * Route segments that are spelled differently per language are rewritten to the real folder by
 * `proxy.ts` (see `localizedSegments`).
 */

/** Per-locale spelling of route segments → the folder name used in `app/`. */
export const localizedSegments: Record<Locale, Record<string, string>> = {
  pl: { archiwum: 'archiwum' },
  en: { archive: 'archiwum' },
}

const archiveSegment: Record<Locale, string> = { pl: 'archiwum', en: 'archive' }

const enc = (slug: string) => encodeURIComponent(slug)

export const localizePath = (locale: Locale, path = '/'): string => {
  const clean = path.startsWith('/') ? path : `/${path}`
  return clean === '/' ? `/${locale}` : `/${locale}${clean}`
}

export const routes = {
  home: (locale: Locale) => `/${locale}`,
  page: (locale: Locale, slug?: string | null) =>
    !slug || slug === 'home' ? `/${locale}` : `/${locale}/${enc(slug)}`,
  posts: (locale: Locale) => `/${locale}/posts`,
  postsPage: (locale: Locale, page: number) =>
    page <= 1 ? `/${locale}/posts` : `/${locale}/posts/page/${page}`,
  post: (locale: Locale, slug: string) => `/${locale}/posts/${enc(slug)}`,
  seasonArchive: (locale: Locale, slug: string) =>
    `/${locale}/posts/${archiveSegment[locale]}/${enc(slug)}`,
  search: (locale: Locale, query?: string) =>
    query ? `/${locale}/search?q=${encodeURIComponent(query)}` : `/${locale}/search`,
}

/** Link to a CMS document (page or post) in the given locale. */
export const docPath = (
  locale: Locale,
  relationTo: string | undefined | null,
  slug: string | undefined | null,
): string | null => {
  if (!slug) return null
  if (relationTo === 'posts') return routes.post(locale, slug)
  if (relationTo === 'pages' || !relationTo) return routes.page(locale, slug)
  return `/${locale}/${relationTo}/${enc(slug)}`
}

/** Splits `/en/posts/x` into `{ locale: 'en', rest: '/posts/x' }`. */
export const splitLocale = (pathname: string): { locale: Locale | null; rest: string } => {
  const [, first, ...rest] = pathname.split('/')
  if (isLocale(first)) return { locale: first, rest: `/${rest.join('/')}`.replace(/\/$/, '') || '/' }
  return { locale: null, rest: pathname || '/' }
}

/**
 * Same route in another language, used when a page doesn't publish explicit alternates.
 * Translates localized segments (archiwum ↔ archive); CMS slugs are kept as they are.
 */
export const switchLocalePath = (pathname: string, target: Locale): string => {
  const { locale, rest } = splitLocale(pathname)
  const from = locale ?? defaultLocale
  const parts = rest.split('/').map((part) => {
    const folder = localizedSegments[from][part]
    if (!folder) return part
    const translated = Object.entries(localizedSegments[target]).find(([, f]) => f === folder)
    return translated ? translated[0] : part
  })
  return localizePath(target, parts.join('/') || '/')
}
