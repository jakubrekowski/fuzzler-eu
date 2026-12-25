import configPromise from '@payload-config'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'

import type { Album, Contributor, Media, Photo, Season, Video } from '@/payload-types'
import type { Locale } from '@/i18n/config'
import { ALBUM_PAGE_SIZE, albumPath } from './albumPaths'
import { PILE_PRINTS } from './pile'
import { isVideoPlatform } from './platforms'
import { editionPageOf, getPageTree, pagePathOf } from './pageTree'

const payloadP = () => getPayload({ config: configPromise })

const idOf = (v: number | { id: number } | null | undefined) =>
  v == null ? null : typeof v === 'object' ? v.id : v

export type PileAlbum = {
  album: Album
  /** Top print first. Up to 3. */
  prints: Photo[]
  /** Uploaded photos, or the item count given for an external album. */
  photoCount: number
  videoCount: number
  /** Album page (uploads) or the external link. */
  href: string | null
  external: boolean
}

export type EditionData = {
  season: Season
  /** Edition page URL in this language, if the edition has a page. */
  path: string | null
  albums: PileAlbum[]
  videos: Video[]
  /** Everything in the edition: uploads and external albums together. */
  counts: { photos: number; videos: number; authors: number }
}

const visible: Where = { hidden: { not_equals: true } }

export const editionPathFor = async (seasonId: number, locale: Locale, draft = false) => {
  const tree = await getPageTree(draft)
  const page = editionPageOf(tree, seasonId)
  return page ? pagePathOf(tree, page.id, locale) : null
}

/** Photos picked for the pile, in that order, topped up with featured and then first photos. */
const topPrints = async (album: Album, locale: Locale): Promise<Photo[]> => {
  const payload = await payloadP()
  const find = (where: Where, limit: number) =>
    payload
      .find({
        collection: 'photos',
        where: { and: [where, { album: { equals: album.id } }, visible] },
        sort: ['-featured', 'sortOrder', 'createdAt'],
        limit,
        depth: 1,
        locale,
        overrideAccess: false,
      })
      .then((r) => r.docs)

  const ids = (album.previews ?? []).map((p) => idOf(p)!)
  // Read again at depth 1, so the authors are populated.
  const docs = ids.length ? await find({ id: { in: ids } }, ids.length) : []
  const picked = ids.map((id) => docs.find((d) => d.id === id)).filter((d): d is Photo => Boolean(d))
  if (picked.length >= PILE_PRINTS) return picked.slice(0, PILE_PRINTS)
  const rest = await find(ids.length ? { id: { not_in: ids } } : {}, PILE_PRINTS - picked.length)
  return [...picked, ...rest]
}

/** Photo on top of the album's pile: its first pick, else a featured or the first photo. */
export const albumCover = async (album: Album, locale: Locale): Promise<Photo | null> =>
  (await topPrints(album, locale))[0] ?? null

export const getEdition = cache(
  async (seasonId: number, locale: Locale, draft = false): Promise<EditionData | null> => {
    const payload = await payloadP()
    const season = await payload.findByID({
      collection: 'seasons',
      id: seasonId,
      depth: 1,
      locale,
      disableErrors: true,
      // Joins are fetched separately (hidden albums filtered).
      joins: false,
    })
    if (!season) return null

    const path = await editionPathFor(seasonId, locale, draft)

    const [{ docs: albums }, { docs: videos }] = await Promise.all([
      payload.find({
        collection: 'albums',
        where: { and: [{ season: { equals: seasonId } }, visible] },
        sort: ['sortOrder', 'date', 'createdAt'],
        limit: 200,
        depth: 1,
        locale,
        overrideAccess: false,
        joins: false,
      }),
      payload.find({
        collection: 'videos',
        where: { and: [{ season: { equals: seasonId } }, visible] },
        sort: ['sortOrder', '-publishedAt'],
        limit: 100,
        depth: 1,
        locale,
        overrideAccess: false,
      }),
    ])

    const piles = await Promise.all(
      albums.map(async (album): Promise<PileAlbum> => {
        const external = album.source === 'external'
        // An external YouTube / Vimeo playlist counts films, every other platform photos.
        const playlist = external && isVideoPlatform(album.platform)
        const [prints, photoCount] = await Promise.all([
          topPrints(album, locale),
          external
            ? Promise.resolve(playlist ? 0 : (album.itemCount ?? 0))
            : payload
                .count({ collection: 'photos', where: { and: [{ album: { equals: album.id } }, visible] }, overrideAccess: false })
                .then((r) => r.totalDocs),
        ])
        const linkedVideos = videos.filter((v) => idOf(v.album) === album.id).length
        const videoCount = playlist ? Math.max(linkedVideos, album.itemCount ?? 0) : linkedVideos
        return {
          album,
          prints,
          photoCount,
          videoCount,
          external,
          href: external ? (album.url ?? null) : path ? albumPath(path, album.slug) : null,
        }
      }),
    )

    const albumIds = new Set(piles.map((p) => p.album.id))
    const authors = new Set<number>()
    for (const p of piles) {
      const a = idOf(p.album.author as Contributor | number | null)
      if (a) authors.add(a)
      for (const print of p.prints) {
        const pa = idOf(print.author as Contributor | number | null)
        if (pa) authors.add(pa)
      }
    }
    for (const v of videos) {
      const va = idOf(v.author as Contributor | number | null)
      if (va) authors.add(va)
    }

    return {
      season,
      path,
      albums: piles,
      videos,
      counts: {
        photos: piles.reduce((n, p) => n + p.photoCount, 0),
        // Films filed under an album are already in that album's count.
        videos: piles.reduce((n, p) => n + p.videoCount, 0) + videos.filter((v) => !albumIds.has(idOf(v.album) ?? 0)).length,
        authors: authors.size,
      },
    }
  },
)

/** An archive photo, or a picture from the media library (only as the season's photo). */
export type Picture = Photo | Media

/** Cover of an edition: the season's photo, else the top print of the first official album. */
export const editionCover = (data: EditionData): Picture | null => {
  const cover = data.season.cover?.value
  if (cover && typeof cover === 'object') return cover
  const official = data.albums.find((a) => a.album.kind === 'official' && a.prints[0])
  return official?.prints[0] ?? data.albums.find((a) => a.prints[0])?.prints[0] ?? null
}

/** Archived seasons, newest first (or the ones picked, in that order). */
export const getSeasons = async (locale: Locale, picked?: (number | Season)[] | null): Promise<Season[]> => {
  const payload = await payloadP()
  const ids = (picked ?? []).map((s) => (typeof s === 'object' ? s.id : s))
  const { docs } = await payload.find({
    collection: 'seasons',
    where: ids.length ? { id: { in: ids } } : { archived: { equals: true } },
    sort: '-startDate',
    limit: 24,
    depth: 1,
    locale,
    joins: false,
  })
  return ids.length ? ids.map((id) => docs.find((d) => d.id === id)).filter((d): d is Season => Boolean(d)) : docs
}

export type AlbumPageData = {
  album: Album
  photos: Photo[]
  videos: Video[]
  page: number
  totalPages: number
  totalPhotos: number
  /** Authors of all photos in the album, not just of this page. */
  authors: string[]
}

/** One page of an album's visible photos. `id` settles ties, so pages never overlap. */
const findAlbumPhotos = async (albumId: number, page: number, locale: Locale) =>
  (await payloadP()).find({
    collection: 'photos',
    where: { and: [{ album: { equals: albumId } }, visible] },
    sort: ['sortOrder', 'takenAt', 'createdAt', 'id'],
    limit: ALBUM_PAGE_SIZE,
    page,
    depth: 1,
    locale,
    overrideAccess: false,
  })

/** Next batch of photos for an album already open in the browser. */
export const getAlbumBatch = async (
  albumId: number,
  page: number,
  locale: Locale,
): Promise<{ album: Album; photos: Photo[] } | null> => {
  const payload = await payloadP()
  const { docs } = await payload.find({
    collection: 'albums',
    where: { and: [{ id: { equals: albumId } }, { source: { equals: 'upload' } }, visible] },
    limit: 1,
    depth: 0,
    locale,
    overrideAccess: false,
    joins: false,
  })
  if (!docs[0]) return null
  return { album: docs[0], photos: (await findAlbumPhotos(albumId, page, locale)).docs }
}

const albumAuthors = async (albumId: number): Promise<string[]> => {
  const payload = await payloadP()
  const { values } = await payload.findDistinct({
    collection: 'photos',
    field: 'author',
    where: { and: [{ album: { equals: albumId } }, visible] },
    overrideAccess: false,
  })
  const ids = values.map((v) => idOf(v.author as Contributor | number | null)).filter((id): id is number => id != null)
  if (!ids.length) return []
  const { docs } = await payload.find({
    collection: 'contributors',
    where: { id: { in: ids } },
    sort: 'name',
    pagination: false,
    depth: 0,
    overrideAccess: false,
  })
  return docs.map((d) => d.name)
}

export const getAlbumPage = cache(
  async (seasonId: number, slug: string, page: number, locale: Locale): Promise<AlbumPageData | null> => {
    const payload = await payloadP()
    const { docs } = await payload.find({
      collection: 'albums',
      where: { and: [{ slug: { equals: slug } }, { season: { equals: seasonId } }, { source: { equals: 'upload' } }, visible] },
      limit: 1,
      depth: 1,
      locale,
      overrideAccess: false,
      joins: false,
    })
    const album = docs[0]
    if (!album) return null

    const [photos, authors, videos] = await Promise.all([
      findAlbumPhotos(album.id, page, locale),
      albumAuthors(album.id),
      payload.find({
        collection: 'videos',
        where: { and: [{ album: { equals: album.id } }, visible] },
        sort: ['sortOrder', '-publishedAt'],
        limit: 50,
        depth: 1,
        locale,
        overrideAccess: false,
      }),
    ])

    return {
      album,
      photos: photos.docs,
      videos: videos.docs,
      page: photos.page ?? page,
      totalPages: Math.max(1, photos.totalPages),
      totalPhotos: photos.totalDocs,
      authors,
    }
  },
)
