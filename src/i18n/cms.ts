import configPromise from '@payload-config'
import { getPayload, type Where } from 'payload'

import type { Page, Post } from '@/payload-types'

import { defaultLocale, locales, type Locale } from './config'
import { docPath } from './paths'
import { getPageTree, pagePathsOf } from '@/archive/pageTree'

/**
 * Localized slug lookups. Slugs are localized, but documents that haven't been translated yet
 * have no slug in that language: they stay reachable under the default-locale slug and render
 * with fallback (Polish) content. When a translated slug exists, the other spelling redirects
 * to it, so every document has one canonical URL per language.
 */

type SlugCollection = 'pages' | 'posts'
type DocFor<C extends SlugCollection> = C extends 'pages' ? Page : Post

export type SlugLookup<C extends SlugCollection> = {
  doc: DocFor<C> | null
  /** Canonical URL when the requested slug belongs to another language. */
  redirectTo?: string
}

type LookupArgs = {
  locale: Locale
  slug: string
  draft: boolean
  /** Extra constraints (e.g. published posts only). */
  where?: Where
  depth?: number
}

/** Page used for `/<locale>`: the one whose default-locale slug is `home`. */
export const HOME_SLUG = 'home'

export const findBySlug = async <C extends SlugCollection>(
  collection: C,
  { locale, slug, draft, where, depth }: LookupArgs,
): Promise<SlugLookup<C>> => {
  const payload = await getPayload({ config: configPromise })
  const common = {
    collection,
    draft,
    depth,
    limit: 1,
    pagination: false as const,
    overrideAccess: draft,
  }
  const whereSlug = (value: string): Where =>
    where ? { and: [where, { slug: { equals: value } }] } : { slug: { equals: value } }

  const findIdIn = async (searchLocale: Locale) => {
    const { docs } = await payload.find({
      ...common,
      depth: 0,
      locale: searchLocale,
      where: whereSlug(slug),
      select: { slug: true },
    })
    return (docs[0] as { id?: number | string } | undefined)?.id
  }

  const byId = (id: number | string) =>
    payload.findByID({
      collection,
      id,
      draft,
      depth,
      locale,
      overrideAccess: draft,
      disableErrors: true,
    }) as Promise<DocFor<C> | null>

  // The home page is identified by its default-locale slug in every language.
  if (collection === 'pages' && slug === HOME_SLUG) {
    const id = await findIdIn(defaultLocale)
    return { doc: id ? await byId(id) : null }
  }

  const { docs } = await payload.find({ ...common, locale, where: whereSlug(slug) })
  if (docs[0]) return { doc: docs[0] as DocFor<C> }

  // Not found in this language: maybe it's the slug of another language.
  for (const other of locales) {
    if (other === locale) continue
    const id = await findIdIn(other)
    if (!id) continue

    const own = (await payload.findByID({
      collection,
      id,
      draft,
      depth: 0,
      locale,
      fallbackLocale: false,
      overrideAccess: draft,
      disableErrors: true,
      select: { slug: true },
    })) as { slug?: string | null } | null

    if (own?.slug && own.slug !== slug) {
      return { doc: null, redirectTo: docPath(locale, collection, own.slug) ?? undefined }
    }
    // Untranslated slug: serve the document under the other language's slug (fallback content).
    return { doc: await byId(id) }
  }

  return { doc: null }
}

/** Slug of a document in each locale (missing translations fall back to the default slug). */
export const getLocalizedSlugs = async (
  collection: SlugCollection,
  id: number | string,
  draft = false,
): Promise<Record<Locale, string | null>> => {
  const payload = await getPayload({ config: configPromise })
  const doc = (await payload.findByID({
    collection,
    id,
    draft,
    depth: 0,
    locale: 'all',
    overrideAccess: true,
    disableErrors: true,
    select: { slug: true },
  })) as { slug?: Partial<Record<Locale, string | null>> | string | null } | null

  const raw = doc?.slug
  const slugs = typeof raw === 'object' && raw ? raw : { [defaultLocale]: raw ?? null }
  const fallback = slugs[defaultLocale] ?? null
  return Object.fromEntries(locales.map((l) => [l, slugs[l] || fallback])) as Record<
    Locale,
    string | null
  >
}

/** Per-locale URLs of a page/post, for `hreflang` and the language switcher. */
export const getDocAlternates = async (
  collection: SlugCollection,
  id: number | string,
  draft = false,
): Promise<Record<Locale, string>> => {
  if (collection === 'pages') {
    // Nested pages: the URL is the slug chain of their parents (archive/pageTree).
    const tree = await getPageTree(draft)
    const node = tree.get(Number(id))
    if (node?.parent != null) {
      const paths = pagePathsOf(tree, node.id)
      return Object.fromEntries(locales.map((l) => [l, paths[l] ?? `/${l}`])) as Record<Locale, string>
    }
  }
  const slugs = await getLocalizedSlugs(collection, id, draft)
  // The home page keeps `/<locale>` whatever its translated slug is.
  const isHome = collection === 'pages' && slugs[defaultLocale] === HOME_SLUG
  return Object.fromEntries(
    locales.map((l) => [l, docPath(l, collection, isHome ? HOME_SLUG : slugs[l]) ?? `/${l}`]),
  ) as Record<Locale, string>
}
