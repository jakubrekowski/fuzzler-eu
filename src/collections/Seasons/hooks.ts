import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, Where } from 'payload'
import { revalidateTag } from 'next/cache'

import type { Season } from '@/payload-types'
import { invalidatePublicCache } from '@/utilities/cache/invalidatePublicCache'
import { inAllLocales } from '@/utilities/cache/localizedPaths'
import { locales } from '@/i18n/config'
import { routes } from '@/i18n/paths'
import { seasonDateWhere } from '@/utilities/seasons'

/**
 * Labels the posts published inside the season's date range. By default only posts without a
 * season are touched; the one-off `relabel` checkbox also moves posts from other seasons.
 *
 * Writes go straight to the database (current row + latest version row) instead of through
 * `payload.update`: that would re-save each post from its newest draft and could publish
 * unfinished edits. The season is only a label, so no other hooks need to run.
 */
export const labelPostsInSeason: CollectionAfterChangeHook<Season> = async ({ doc, data, req }) => {
  const relabel = Boolean((data as { relabel?: boolean } | undefined)?.relabel)
  const where: Where = {
    and: [
      { publishedAt: { exists: true } },
      ...seasonDateWhere(doc),
      relabel
        ? { or: [{ season: { exists: false } }, { season: { not_equals: doc.id } }] }
        : { season: { exists: false } },
    ],
  }

  const { db } = req.payload
  const updated = await db.updateMany({
    collection: 'posts',
    where,
    data: { season: doc.id },
    req,
    returning: true,
    select: { id: true },
  })
  const ids = (updated ?? []).map((p) => p.id as number)
  if (ids.length === 0) return doc

  // Keep the admin form (which edits the latest version) in step with the label.
  const { docs: versions } = await db.findVersions({
    collection: 'posts',
    where: { and: [{ parent: { in: ids } }, { latest: { equals: true } }] },
    limit: 0,
    pagination: false,
    req,
  })
  for (const v of versions) {
    await db.updateVersion({
      id: v.id,
      collection: 'posts',
      versionData: { ...v, version: { ...v.version, season: doc.id } },
      req,
    })
  }

  req.payload.logger.info(`Season "${doc.title}": labelled ${ids.length} post(s)`)
  return doc
}

const flush = async (slugs: (string | null | undefined)[]) => {
  const paths = slugs
    .filter((s): s is string => Boolean(s))
    .flatMap((s) => locales.map((l) => routes.seasonArchive(l, s)))
  await invalidatePublicCache({
    paths: [...inAllLocales('/'), ...inAllLocales('/posts'), ...paths],
    revalidateLayout: true,
  })
  revalidateTag('posts-sitemap', 'max')
}

export const revalidateSeason: CollectionAfterChangeHook<Season> = async ({ doc, previousDoc, req }) => {
  if (!req.context.disableRevalidate) await flush([doc.slug, previousDoc?.slug])
  return doc
}

export const revalidateSeasonDelete: CollectionAfterDeleteHook<Season> = async ({ doc, req }) => {
  if (!req.context.disableRevalidate) await flush([doc?.slug])
  return doc
}
