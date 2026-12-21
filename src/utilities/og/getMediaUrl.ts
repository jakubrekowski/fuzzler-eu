import type { Media, Photo } from '@/payload-types'

import { getServerSideURL } from '../getURL'

export function getMediaUrl(image?: Media | Photo | number | null): string | null {
  if (!image || typeof image !== 'object' || !('url' in image) || !image.url) {
    return null
  }

  const serverUrl = getServerSideURL()
  // Archive photos have no `og` size; `large` is plenty.
  const sizes: { og?: { url?: string | null }; large?: { url?: string | null } } = image.sizes ?? {}
  const ogUrl = sizes.og?.url ?? ('album' in image ? sizes.large?.url : null)

  return ogUrl ? serverUrl + ogUrl : serverUrl + image.url
}
