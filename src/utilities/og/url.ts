import { defaultLocale, type Locale } from '@/i18n/config'

const withLocale = (path: string, locale: Locale) =>
  locale === defaultLocale ? path : `${path}?locale=${locale}`

export function getSiteOgImageUrl(locale: Locale = defaultLocale): string {
  return withLocale('/api/og', locale)
}

export function getPageOgImageUrl(slug: string, locale: Locale = defaultLocale): string {
  return withLocale(`/api/og/page/${encodeURIComponent(slug)}`, locale)
}

export function getPostOgImageUrl(slug: string, locale: Locale = defaultLocale): string {
  return withLocale(`/api/og/post/${encodeURIComponent(slug)}`, locale)
}

export function getPostsListOgImageUrl(locale: Locale = defaultLocale): string {
  return withLocale('/api/og/posts', locale)
}

export function getAlbumOgImageUrl(id: number, locale: Locale = defaultLocale): string {
  return withLocale(`/api/og/album/${id}`, locale)
}

export function getSeasonOgImageUrl(slug: string, locale: Locale = defaultLocale): string {
  return withLocale(`/api/og/season/${encodeURIComponent(slug)}`, locale)
}

/** Reads the `?locale=` query of an OG image request. */
export const ogLocaleFromRequest = (request: Request): string | null =>
  new URL(request.url).searchParams.get('locale')
