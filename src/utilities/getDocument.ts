import type { Config } from 'src/payload-types'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { unstable_cache } from 'next/cache'

import type { Locale } from '@/i18n/config'

type Collection = keyof Config['collections']

async function getDocument(collection: Collection, id: string, locale: Locale, depth = 0) {
  try {
    const payload = await getPayload({ config: configPromise })
    return await payload.findByID({
      collection,
      id,
      depth,
      locale,
      disableErrors: true,
    })
  } catch (error) {
    console.error(`Error fetching document from ${collection} with id ${id}:`, error)
    return null
  }
}

/**
 * Returns a unstable_cache function mapped with the cache tag for the document
 */
export const getCachedDocument = (collection: Collection, id: string, locale: Locale) =>
  unstable_cache(async () => getDocument(collection, id, locale), [collection, id, locale], {
    tags: [`${collection}_${id}`],
  })
