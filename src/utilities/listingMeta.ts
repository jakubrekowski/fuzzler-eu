import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import type { Locale } from '@/i18n/config'
import { getMediaUrl } from './og/getMediaUrl'

export type ListingMeta = { title: string | null; description: string | null; imageUrl: string | null }

const empty: ListingMeta = { title: null, description: null, imageUrl: null }

/**
 * Meta tags set in Ustawienia witryny → Wpisy i wyszukiwarka for the post list or search.
 * Read without locale fallback: an untranslated field keeps that language's built-in text
 * instead of showing the Polish one.
 */
export const getListingMeta = (kind: 'posts' | 'search', locale: Locale): Promise<ListingMeta> =>
  unstable_cache(
    async () => {
      try {
        const payload = await getPayload({ config: configPromise })
        const settings = await payload.findGlobal({
          slug: 'site-settings',
          depth: 1,
          locale,
          fallbackLocale: false,
          select: { postsMeta: true, searchMeta: true },
        })
        const meta = kind === 'posts' ? settings.postsMeta : settings.searchMeta
        return {
          title: meta?.title?.trim() || null,
          description: meta?.description?.trim() || null,
          imageUrl: getMediaUrl(meta?.image),
        }
      } catch (error) {
        console.error(`Error fetching ${kind} meta:`, error)
        return empty
      }
    },
    ['listing-meta', kind, locale],
    { tags: ['global_site-settings'] },
  )()
