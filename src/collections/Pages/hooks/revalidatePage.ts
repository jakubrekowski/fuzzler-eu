import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidateTag } from 'next/cache'
import { invalidatePublicCache } from '@/utilities/cache/invalidatePublicCache'
import { localizedDocPaths } from '@/utilities/cache/localizedPaths'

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

      payload.logger.info(`Revalidating page at paths: ${paths.join(', ')}`)

      await invalidatePublicCache({ paths })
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
