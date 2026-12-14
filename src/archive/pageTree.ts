import configPromise from '@payload-config'
import { getPayload, type PayloadRequest } from 'payload'
import { cache } from 'react'

import { defaultLocale, locales, type Locale } from '@/i18n/config'

/**
 * Pages can sit under a parent page (`parent` field), which gives them nested URLs:
 *   /pl/poprzednie-edycje            ← parent, skin „archiwum”
 *   /pl/poprzednie-edycje/sezon-2    ← child, edition page (skin inherited)
 *   /pl/poprzednie-edycje/sezon-2/<album>   ← album route (see app/[locale]/[...rest])
 *
 * The site has a few dozen pages, so the whole tree (ids, parents, slugs in every language,
 * skin and edition) is loaded in one query per request and walked in memory.
 */

export type PageSkin = 'default' | 'archive'
export const pageSkins: PageSkin[] = ['default', 'archive']

export type TreeNode = {
  id: number
  parent: number | null
  slug: Partial<Record<Locale, string | null>>
  title: Partial<Record<Locale, string | null>>
  skin: PageSkin | 'inherit' | null
  edition: number | null
}

export type PageTree = Map<number, TreeNode>

const HOME_SLUG = 'home'
const MAX_DEPTH = 8

type RawPage = {
  id: number
  parent?: number | { id: number } | null
  slug?: string | Partial<Record<Locale, string | null>> | null
  title?: string | Partial<Record<Locale, string | null>> | null
  appearance?: { skin?: string | null } | null
  edition?: number | { id: number } | null
}

const relId = (v: number | { id: number } | null | undefined) =>
  v == null ? null : typeof v === 'object' ? v.id : v

const byLocale = (v: RawPage['slug']): Partial<Record<Locale, string | null>> =>
  typeof v === 'object' && v ? v : { [defaultLocale]: v ?? null }

export const loadPageTree = async ({
  draft = false,
  req,
}: { draft?: boolean; req?: PayloadRequest } = {}): Promise<PageTree> => {
  const payload = req?.payload ?? (await getPayload({ config: configPromise }))
  const { docs } = await payload.find({
    collection: 'pages',
    draft,
    depth: 0,
    limit: 0,
    pagination: false,
    locale: 'all',
    overrideAccess: true,
    ...(draft ? {} : { where: { _status: { equals: 'published' } } }),
    select: { slug: true, title: true, parent: true, appearance: true, edition: true },
    req,
  })
  const tree: PageTree = new Map()
  for (const doc of docs as unknown as RawPage[]) {
    tree.set(doc.id, {
      id: doc.id,
      parent: relId(doc.parent),
      slug: byLocale(doc.slug),
      title: byLocale(doc.title),
      skin: (doc.appearance?.skin as TreeNode['skin']) ?? null,
      edition: relId(doc.edition),
    })
  }
  return tree
}

/** Per-request tree for server components (draft mode sees unpublished pages). */
export const getPageTree = cache((draft: boolean) => loadPageTree({ draft }))

export const nodeSlug = (node: TreeNode, locale: Locale) =>
  node.slug[locale] || node.slug[defaultLocale] || null

export const nodeTitle = (node: TreeNode, locale: Locale) =>
  node.title[locale] || node.title[defaultLocale] || ''

/** Root → node. Stops on a missing parent (unpublished) or a cycle. */
export const chainOf = (tree: PageTree, id: number): TreeNode[] => {
  const chain: TreeNode[] = []
  const seen = new Set<number>()
  let node = tree.get(id)
  while (node && !seen.has(node.id) && chain.length < MAX_DEPTH) {
    chain.unshift(node)
    seen.add(node.id)
    node = node.parent != null ? tree.get(node.parent) : undefined
  }
  return chain
}

const enc = (s: string) => encodeURIComponent(s)

/** Public URL of a page in a language, e.g. `/pl/poprzednie-edycje/sezon-2`. */
export const pagePathOf = (tree: PageTree, id: number, locale: Locale): string | null => {
  const chain = chainOf(tree, id)
  if (!chain.length) return null
  if (chain.length === 1 && chain[0].slug[defaultLocale] === HOME_SLUG) return `/${locale}`
  const slugs = chain.map((n) => nodeSlug(n, locale))
  if (slugs.some((s) => !s)) return null
  return `/${locale}/${slugs.map((s) => enc(s!)).join('/')}`
}

export const pagePathsOf = (tree: PageTree, id: number): Partial<Record<Locale, string>> =>
  Object.fromEntries(
    locales.flatMap((l) => {
      const path = pagePathOf(tree, id, l)
      return path ? [[l, path]] : []
    }),
  )

/** First explicit skin walking up from the page; `default` when none is set. */
export const skinOf = (tree: PageTree, id: number): PageSkin => {
  const chain = chainOf(tree, id)
  for (let i = chain.length - 1; i >= 0; i--) {
    const skin = chain[i].skin
    if (skin && skin !== 'inherit') return skin
  }
  return 'default'
}

export type PathMatch = { id: number; redirectTo?: string }

/**
 * Finds the page whose slug chain equals the URL segments. Slugs in another language (or an
 * untranslated page's default slug) match too and redirect to the canonical spelling.
 */
export const findPageByPath = (tree: PageTree, locale: Locale, segments: string[]): PathMatch | null => {
  const wanted = segments.map((s) => decodeURIComponent(s))
  const last = wanted[wanted.length - 1]
  let fallback: PathMatch | null = null

  for (const node of tree.values()) {
    if (!Object.values(node.slug).includes(last)) continue
    const chain = chainOf(tree, node.id)
    if (chain.length !== wanted.length) continue

    if (chain.every((n, i) => nodeSlug(n, locale) === wanted[i])) return { id: node.id }

    const otherSpelling = [defaultLocale, ...locales].some((l) =>
      chain.every((n, i) => (n.slug[l] || n.slug[defaultLocale]) === wanted[i]),
    )
    if (otherSpelling && !fallback) {
      const canonical = pagePathOf(tree, node.id, locale)
      fallback = { id: node.id, redirectTo: canonical ?? undefined }
    }
  }
  return fallback
}

/** The page that presents an edition (`edition` field), if any. */
export const editionPageOf = (tree: PageTree, seasonId: number): TreeNode | null => {
  for (const node of tree.values()) if (node.edition === seasonId) return node
  return null
}

/**
 * Edition tabs for a page: the edition pages that share its group. On an edition page that is
 * its siblings; on the group page (e.g. /poprzednie-edycje) its own children.
 */
export const editionGroupOf = (
  tree: PageTree,
  id: number,
): { group: TreeNode | null; editions: TreeNode[] } => {
  const node = tree.get(id)
  if (!node) return { group: null, editions: [] }
  const groupId = node.edition != null ? node.parent : node.id
  const editions = [...tree.values()].filter(
    (n) => n.edition != null && (groupId == null ? n.parent == null : n.parent === groupId),
  )
  return { group: groupId != null ? (tree.get(groupId) ?? null) : null, editions }
}

/** Every descendant of a page (children first level, then theirs). */
export const descendantsOf = (tree: PageTree, id: number): TreeNode[] => {
  const out: TreeNode[] = []
  const walk = (parentId: number, depth: number) => {
    if (depth > MAX_DEPTH) return
    for (const n of tree.values()) {
      if (n.parent === parentId) {
        out.push(n)
        walk(n.id, depth + 1)
      }
    }
  }
  walk(id, 0)
  return out
}
