import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidateTag } from 'next/cache'
import { invalidatePublicCache } from '@/utilities/cache/invalidatePublicCache'
import { localizedDocPaths } from '@/utilities/cache/localizedPaths'
import { descendantsOf, loadPageTree, pagePathsOf } from '@/archive/pageTree'

import type { Page } from '../../../payload-types'

export const revalidatePage: CollectionAfterChangeHook<Page> = async ({
  doc,
  previousDoc,
  req,
}) => {
  const { payload, context } = req
  if (!context.disableRevalidate) {
    const wasPublished = previousDoc?._status === 'published'
    if (doc._status === 'published' || wasPublished) {
      // Slugs are localized: refresh the page in every language (and its old URL, if renamed).
      const paths = await localizedDocPaths({
        collection: 'pages',
        id: doc.id,
        req,
        extraSlugs: [doc.slug, previousDoc?.slug],
      })

      // Nested pages (and their children) live under their parent's URL.
      const grouped = Boolean(doc.parent || previousDoc?.parent || doc.edition || previousDoc?.edition)
      try {
        const tree = await loadPageTree({ req })
        for (const id of [doc.id, ...descendantsOf(tree, doc.id).map((n) => n.id)]) {
          paths.push(...Object.values(pagePathsOf(tree, id)))
        }
      } catch (error) {
        payload.logger.warn({ err: error }, 'Could not resolve nested page paths')
      }

      payload.logger.info(`Revalidating page at paths: ${paths.join(', ')}`)

      // Edition tabs and archive blocks on other pages list this page: refresh them all.
      await invalidatePublicCache({ paths, revalidateLayout: grouped })
      revalidateTag('pages-sitemap', 'max')
    }
  }
  return doc
}

export const revalidateDelete: CollectionAfterDeleteHook<Page> = async ({ doc, req }) => {
  if (!req.context.disableRevalidate) {
    const paths = await localizedDocPaths({
      collection: 'pages',
      id: doc.id,
      req,
      extraSlugs: [doc?.slug],
    })
    await invalidatePublicCache({ paths })
    revalidateTag('pages-sitemap', 'max')
  }

  return doc
}
