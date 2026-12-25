import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Page } from '@/payload-types'
import { albumCover, editionCover, getEdition } from '@/archive/data'
import { albumDescription } from '@/archive/format'
import { homeStatic } from '@/endpoints/seed/home-static'
import { getOgBranding } from '@/utilities/og/branding'
import { getMediaUrl } from '@/utilities/og/getMediaUrl'
import { prepareOgBackgroundImage } from '@/utilities/og/resolveImageDataUri'
import type { RenderOgImageOptions } from '@/utilities/og/render'
import { toLocale, type Locale } from '@/i18n/config'
import { findBySlug } from '@/i18n/cms'
import { getDictionary } from '@/i18n/dictionaries'

async function resolveBackgroundImage(url: string | null): Promise<string | null> {
  if (!url) return null
  return prepareOgBackgroundImage(url)
}

/** The edition's cover photo, for pages about an edition that have no SEO image. */
async function editionImageUrl(seasonId: number | null, locale: Locale): Promise<string | null> {
  if (!seasonId) return null
  const edition = await getEdition(seasonId, locale)
  return edition ? getMediaUrl(editionCover(edition)) : null
}

async function withBranding(
  data: Omit<RenderOgImageOptions, 'branding'>,
): Promise<RenderOgImageOptions> {
  const branding = await getOgBranding()
  return { ...data, branding }
}

export async function getSiteOgData(localeParam?: string | null): Promise<RenderOgImageOptions> {
  const locale = toLocale(localeParam)
  const siteDescription = getDictionary(locale).meta.siteDescription
  let title = 'Fuzzler'
  let description = siteDescription

  try {
    const { doc } = await findBySlug('pages', { locale, slug: 'home', draft: false })
    const page = doc ?? homeStatic
    title = page.meta?.title || page.title || title
    description = page.meta?.description || siteDescription
  } catch {
    // Use defaults when the database is unavailable
  }

  return withBranding({ title, description, kind: 'site' })
}

export async function getPageOgData(
  slug: string,
  localeParam?: string | null,
): Promise<RenderOgImageOptions> {
  const locale = toLocale(localeParam)
  const decodedSlug = decodeURIComponent(slug)

  let title = 'Fuzzler'
  let description: string | null = null
  let backgroundImageUrl: string | null = null

  try {
    const { doc } = await findBySlug('pages', { locale, slug: decodedSlug, draft: false })
    let page: Page | null = doc

    if (!page && decodedSlug === 'home') {
      page = homeStatic as Page
    }

    if (page) {
      title = page.meta?.title || page.title || title
      description = page.meta?.description ?? null
      const seasonId = typeof page.edition === 'object' ? (page.edition?.id ?? null) : (page.edition ?? null)
      backgroundImageUrl = await resolveBackgroundImage(
        getMediaUrl(page.meta?.image) ?? (await editionImageUrl(seasonId, locale)),
      )
    }
  } catch {
    // Fall back to generic branding
  }

  return withBranding({
    title,
    description,
    kind: decodedSlug === 'home' ? 'site' : 'page',
    backgroundImageUrl,
  })
}

export async function getPostOgData(
  slug: string,
  localeParam?: string | null,
): Promise<RenderOgImageOptions> {
  const locale = toLocale(localeParam)
  const decodedSlug = decodeURIComponent(slug)

  let title = 'Fuzzler'
  let description: string | null = null
  let backgroundImageUrl: string | null = null

  try {
    const { doc: post } = await findBySlug('posts', {
      locale,
      slug: decodedSlug,
      draft: false,
      depth: 1,
    })

    if (post) {
      title = post.meta?.title || post.title || title
      description =
        post.meta?.description || post.description || (typeof post.lead === 'string' ? post.lead : null)
      backgroundImageUrl = await resolveBackgroundImage(
        getMediaUrl(post.meta?.image) ?? getMediaUrl(post.heroImage),
      )
    }
  } catch {
    // Fall back to generic branding
  }

  return withBranding({
    title,
    description,
    kind: 'post',
    backgroundImageUrl,
  })
}

/** Archive of a past season's posts (`/posts/archiwum/<slug>`). */
export async function getSeasonOgData(
  slug: string,
  localeParam?: string | null,
): Promise<RenderOgImageOptions> {
  const locale = toLocale(localeParam)
  const t = getDictionary(locale).seasons

  let title = t.archive
  let backgroundImageUrl: string | null = null

  try {
    const payload = await getPayload({ config: configPromise })
    const { docs } = await payload.find({
      collection: 'seasons',
      depth: 0,
      joins: false,
      limit: 1,
      locale,
      where: { slug: { equals: decodeURIComponent(slug) } },
    })
    if (docs[0]) {
      title = docs[0].title
      backgroundImageUrl = await resolveBackgroundImage(await editionImageUrl(docs[0].id, locale))
    }
  } catch {
    // Fall back to generic branding
  }

  return withBranding({
    title,
    description: t.metaDescription(title),
    kind: 'post',
    backgroundImageUrl,
  })
}

/** Photo album of an edition: its title over the photo on top of its pile. */
export async function getAlbumOgData(
  id: string,
  localeParam?: string | null,
): Promise<RenderOgImageOptions> {
  const locale = toLocale(localeParam)

  let title = 'Fuzzler'
  let description: string | null = null
  let backgroundImageUrl: string | null = null

  try {
    const payload = await getPayload({ config: configPromise })
    const { docs } = await payload.find({
      collection: 'albums',
      where: {
        and: [{ id: { equals: Number(id) } }, { source: { equals: 'upload' } }, { hidden: { not_equals: true } }],
      },
      limit: 1,
      depth: 1,
      locale,
      overrideAccess: false,
      joins: false,
    })
    const album = docs[0]
    if (album) {
      const [cover, { totalDocs }] = await Promise.all([
        albumCover(album, locale),
        payload.count({
          collection: 'photos',
          where: { and: [{ album: { equals: album.id } }, { hidden: { not_equals: true } }] },
          overrideAccess: false,
        }),
      ])
      title = album.title
      description =
        typeof album.season === 'object' ? albumDescription(album, album.season, totalDocs, locale) : album.description ?? null
      backgroundImageUrl = await resolveBackgroundImage(getMediaUrl(cover))
    }
  } catch {
    // Fall back to generic branding
  }

  return withBranding({ title, description, kind: 'album', backgroundImageUrl })
}

export async function getPostsListOgData(localeParam?: string | null): Promise<RenderOgImageOptions> {
  const locale: Locale = toLocale(localeParam)
  return withBranding({
    title: 'Fuzz News',
    description: getDictionary(locale).meta.postsDescription,
    kind: 'post',
  })
}
