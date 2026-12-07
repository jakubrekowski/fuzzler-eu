import type { Page } from '@/payload-types'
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
      backgroundImageUrl = await resolveBackgroundImage(getMediaUrl(page.meta?.image))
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

export async function getPostsListOgData(localeParam?: string | null): Promise<RenderOgImageOptions> {
  const locale: Locale = toLocale(localeParam)
  return withBranding({
    title: 'Fuzz News',
    description: getDictionary(locale).meta.postsDescription,
    kind: 'post',
  })
}
