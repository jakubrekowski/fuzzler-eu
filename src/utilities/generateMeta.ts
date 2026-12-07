import type { Metadata } from 'next'

import type { Media, Page, Post, Config } from '../payload-types'

import { locales, ogLocales, type Locale } from '@/i18n/config'
import { getSiteLocales, primarySiteLocale } from '@/i18n/site'
import { docPath } from '@/i18n/paths'
import { getMediaUrl } from './og/getMediaUrl'
import { getPageOgImageUrl, getPostOgImageUrl } from './og/url'
import { mergeOpenGraph } from './mergeOpenGraph'

const getImageURL = (image?: Media | Config['db']['defaultIDType'] | null) => {
  if (!image || typeof image !== 'object') return null
  return getMediaUrl(image)
}

/**
 * `canonical` + `hreflang` alternates for a localized route, limited to the languages enabled on
 * the site. `x-default` points at the main language, which is also where `/` sends visitors
 * without a language preference. A single-language site gets only the canonical URL.
 */
export const localeAlternates = (
  locale: Locale,
  paths: Partial<Record<Locale, string>>,
  siteLocales: readonly Locale[] = locales,
): Metadata['alternates'] => {
  const enabled = siteLocales.filter((l) => paths[l])
  if (enabled.length < 2) return { canonical: paths[locale] }
  const languages: Record<string, string> = {}
  for (const l of enabled) languages[l] = paths[l]!
  const main = primarySiteLocale(siteLocales)
  if (paths[main]) languages['x-default'] = paths[main]!
  return { canonical: paths[locale], languages }
}

export const generateMeta = async (args: {
  doc: Partial<Page> | Partial<Post> | null
  collection: 'pages' | 'posts'
  locale: Locale
  /** Per-locale URLs of the document (see `getDocAlternates`). */
  alternates?: Partial<Record<Locale, string>>
}): Promise<Metadata> => {
  const { doc, collection, locale, alternates } = args

  const cmsImage = getImageURL(doc?.meta?.image)
  const slug = typeof doc?.slug === 'string' ? doc.slug : null
  const dynamicOgImage =
    !cmsImage && slug
      ? collection === 'posts'
        ? getPostOgImageUrl(slug, locale)
        : getPageOgImageUrl(slug, locale)
      : null
  const ogImage = cmsImage ?? dynamicOgImage

  const pageTitle = doc?.meta?.title || doc?.title
  const title = pageTitle ? `${pageTitle} | Fuzzler` : 'Fuzzler'

  const path = alternates?.[locale] ?? docPath(locale, collection, slug) ?? `/${locale}`

  return {
    description: doc?.meta?.description,
    ...(alternates ? { alternates: localeAlternates(locale, alternates, await getSiteLocales()) } : {}),
    openGraph: mergeOpenGraph({
      description: doc?.meta?.description || '',
      locale: ogLocales[locale],
      ...(ogImage
        ? {
            images: [
              {
                url: ogImage,
              },
            ],
          }
        : {}),
      title,
      url: path,
    }),
    title,
  }
}
