import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidateTag } from 'next/cache'
import { invalidatePublicCache } from '@/utilities/cache/invalidatePublicCache'
import { inAllLocales, localizedDocPaths } from '@/utilities/cache/localizedPaths'

import type { Post } from '../../../payload-types'

export const revalidatePost: CollectionAfterChangeHook<Post> = async ({
  doc,
  previousDoc,
  req,
}) => {
  const { payload, context } = req
  if (!context.disableRevalidate) {
    const wasPublished = previousDoc?._status === 'published'
    if (doc._status === 'published' || wasPublished) {
      const paths = await localizedDocPaths({
        collection: 'posts',
        id: doc.id,
        req,
        extraSlugs: [doc.slug, previousDoc?.slug],
      })

      payload.logger.info(`Revalidating post at paths: ${paths.join(', ')}`)

      await invalidatePublicCache({
        paths: [...paths, ...inAllLocales('/'), ...inAllLocales('/posts')],
        revalidateLayout: true,
      })
      revalidateTag('posts-sitemap', 'max')
    }
  }
  return doc
}

export const revalidateDelete: CollectionAfterDeleteHook<Post> = async ({ doc, req }) => {
  if (!req.context.disableRevalidate) {
    const paths = await localizedDocPaths({
      collection: 'posts',
      id: doc.id,
      req,
      extraSlugs: [doc?.slug],
    })

    await invalidatePublicCache({
      paths: [...paths, ...inAllLocales('/'), ...inAllLocales('/posts')],
      revalidateLayout: true,
    })
    revalidateTag('posts-sitemap', 'max')
  }

  return doc
}
