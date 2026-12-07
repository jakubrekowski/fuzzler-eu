import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidateTag } from 'next/cache'
import { invalidatePublicCache } from '@/utilities/cache/invalidatePublicCache'

/**
 * Cached pages and globals embed media URLs, alt texts and sizes. Replacing a file deletes the
 * old files, so every cached page (and the header/footer/settings caches) must re-render.
 */
const revalidate = async (context: Record<string, unknown>, log: () => void) => {
  if (context.disableRevalidate) return
  log()
  for (const tag of ['global_header', 'global_footer', 'global_site-settings']) revalidateTag(tag, 'max')
  await invalidatePublicCache({ paths: [], purgeEverything: true })
}

export const revalidateMedia: CollectionAfterChangeHook = async ({ doc, req: { payload, context } }) => {
  await revalidate(context, () => payload.logger.info(`Revalidating pages using media ${doc.id}`))
  return doc
}

export const revalidateMediaDelete: CollectionAfterDeleteHook = async ({ doc, req: { payload, context } }) => {
  await revalidate(context, () => payload.logger.info(`Revalidating pages after deleting media ${doc.id}`))
  return doc
}
