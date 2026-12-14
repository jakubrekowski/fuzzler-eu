import { revalidateTag } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, PayloadRequest } from 'payload'

import { editionPageOf, loadPageTree, pagePathsOf } from '@/archive/pageTree'
import { invalidatePublicCache } from '@/utilities/cache/invalidatePublicCache'
import { inAllLocales } from '@/utilities/cache/localizedPaths'

type Doc = {
  id: number
  season?: number | { id: number } | null
  album?: number | { id: number } | null
  slug?: string | null
}

const idOf = (v: Doc['season']) => (v == null ? null : typeof v === 'object' ? v.id : v)

/** Season of an album / photo / video (photos only know their album). */
const seasonOf = async (doc: Doc, req: PayloadRequest): Promise<number | null> => {
  const direct = idOf(doc.season)
  if (direct) return direct
  const albumId = idOf(doc.album)
  if (!albumId) return null
  const album = await req.payload.findByID({
    collection: 'albums',
    id: albumId,
    depth: 0,
    overrideAccess: true,
    disableErrors: true,
    select: { season: true },
    req,
  })
  return idOf(album?.season as Doc['season'])
}

/**
 * Archive content is shown on the home page (edition teaser), the archive group page, edition
 * pages and album pages. Every cached page is marked stale (cheap: pages re-render on their next
 * visit), and the edition's own URLs are purged from the CDN if one is configured.
 * Bulk uploads call this once per photo; marking stale twice costs nothing.
 */
const revalidate = async (doc: Doc, req: PayloadRequest) => {
  if (req.context.disableRevalidate) return
  const paths = [...inAllLocales('/')]
  try {
    const seasonId = await seasonOf(doc, req)
    if (seasonId) {
      const tree = await loadPageTree({ req })
      const page = editionPageOf(tree, seasonId)
      if (page) {
        for (const p of Object.values(pagePathsOf(tree, page.id))) paths.push(p)
        if (page.parent) for (const p of Object.values(pagePathsOf(tree, page.parent))) paths.push(p)
      }
    }
  } catch (error) {
    req.payload.logger.warn({ err: error }, 'archive: could not resolve paths to revalidate')
  }
  await invalidatePublicCache({ paths, revalidateLayout: true })
  revalidateTag('pages-sitemap', 'max')
}

export const revalidateArchive: CollectionAfterChangeHook = async ({ doc, req }) => {
  await revalidate(doc as Doc, req)
  return doc
}

export const revalidateArchiveDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
  await revalidate(doc as Doc, req)
  return doc
}
