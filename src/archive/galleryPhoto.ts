import type { Photo } from '@/payload-types'
import type { Locale } from '@/i18n/config'
import { formatDate } from '@/i18n/format'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { authorName, photoAlt, type InstaxPhoto } from './components/Prints'

/** What the album page needs of a photo in the browser: the print and its preview. */
export type GalleryPhoto = {
  id: number
  print: InstaxPhoto
  /** Full-size view, also the link without JS. */
  href: string
  src: string
  srcSet?: string
  width?: number | null
  height?: number | null
  alt: string
  author: string | null
  date: string | null
  original: string
  file: string | null
}

export const toGalleryPhoto = (photo: Photo, albumTitle: string, locale: Locale): GalleryPhoto => {
  const { instax, instaxSm, medium, large } = photo.sizes ?? {}
  const cands = [medium, large].filter((s) => s?.url && s.width)
  const last = cands[cands.length - 1]
  return {
    id: photo.id,
    print: { url: photo.url, updatedAt: photo.updatedAt, lqip: photo.lqip, sizes: { instax, instaxSm } },
    href: getMediaUrl(large?.url ?? photo.url, photo.updatedAt),
    src: getMediaUrl(last?.url ?? photo.url, photo.updatedAt),
    srcSet: cands.map((c) => `${getMediaUrl(c!.url, photo.updatedAt)} ${c!.width}w`).join(', ') || undefined,
    width: last?.width ?? photo.width,
    height: last?.height ?? photo.height,
    alt: photoAlt(photo, albumTitle),
    author: authorName(photo.author),
    date: photo.takenAt
      ? formatDate(locale, photo.takenAt, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Warsaw' })
      : null,
    original: getMediaUrl(photo.url, photo.updatedAt),
    file: photo.width && photo.height ? `${photo.width} × ${photo.height}, WebP` : null,
  }
}
