import type { NextRequest } from 'next/server'

import { isLocale } from '@/i18n/config'
import { getAlbumBatch } from '@/archive/data'
import { toGalleryPhoto } from '@/archive/galleryPhoto'

const positiveInt = (v: string | null) => (v && /^[1-9]\d{0,8}$/.test(v) ? Number(v) : null)

/** Further photos of an album, loaded by the gallery: `?album=<id>&page=<n>&locale=<locale>`. */
export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams
  const albumId = positiveInt(query.get('album'))
  const page = positiveInt(query.get('page'))
  const locale = query.get('locale') ?? undefined
  if (!albumId || !page || !isLocale(locale)) return Response.json({ error: 'Bad request' }, { status: 400 })

  const batch = await getAlbumBatch(albumId, page, locale)
  if (!batch) return Response.json({ error: 'Not found' }, { status: 404 })
  return Response.json({ photos: batch.photos.map((p) => toGalleryPhoto(p, batch.album.title, locale)) })
}
