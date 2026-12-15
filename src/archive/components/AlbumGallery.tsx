'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'

import type { Locale } from '@/i18n/config'
import { ALBUM_PAGE_SIZE, albumPageUrl } from '../albumPaths'
import type { GalleryPhoto } from '../galleryPhoto'
import { Lightbox, type LightboxLabels } from './Lightbox'
import { Instax } from './Prints'

type Direction = 'prev' | 'next'
/** Photos of pages `first`–`last`, always without gaps. */
type Loaded = { photos: GalleryPhoto[]; first: number; last: number }

/** How close to the edge of the loaded photos the preview asks for more. */
const PREVIEW_MARGIN = 10

/**
 * Photos of an album. The server sends one page; the next ones load while scrolling, or while
 * clicking through the preview, which goes over the whole album. Without JS the pages are
 * plain links (`/strona/2`), and those URLs stay valid: opened there, the gallery starts from
 * that page and can load the earlier ones too.
 */
export const AlbumGallery: React.FC<{
  album: { id: number; title: string; url: string }
  license: { label: string; short: string; url: string | null }
  locale: Locale
  photos: GalleryPhoto[]
  page: number
  totalPages: number
  totalPhotos: number
  reportHref: string
  labels: LightboxLabels & { prevPage: string; nextPage: string; loading: string; loadFailed: string; pagination: string }
}> = ({ album, license, locale, photos: initial, page, totalPages, totalPhotos, reportHref, labels }) => {
  const [loaded, setLoaded] = useState<Loaded>({ photos: initial, first: page, last: page })
  // Same value, readable right after a batch arrives.
  const latest = useRef(loaded)
  const running = useRef<Partial<Record<Direction, Promise<GalleryPhoto[]>>>>({})
  const [failed, setFailed] = useState(false)
  const [mounted, setMounted] = useState(false)
  const sentinel = useRef<HTMLElement>(null)
  useEffect(() => setMounted(true), [])

  /** Loads the neighbouring page; resolves with its photos (none at the end or on failure). */
  const load = useCallback(
    (direction: Direction): Promise<GalleryPhoto[]> => {
      const current = running.current[direction]
      if (current) return current
      const target = direction === 'next' ? latest.current.last + 1 : latest.current.first - 1
      if (target < 1 || target > totalPages) return Promise.resolve([])

      const run = async () => {
        try {
          const query = new URLSearchParams({ album: String(album.id), page: String(target), locale })
          const res = await fetch(`/next/album-photos?${query}`)
          if (!res.ok) throw new Error(`HTTP ${res.status}`)
          const batch = ((await res.json()) as { photos: GalleryPhoto[] }).photos
          const { photos, first, last } = latest.current
          // The album may have changed since the page was rendered.
          const known = new Set(photos.map((p) => p.id))
          const added = batch.filter((p) => !known.has(p.id))
          latest.current =
            direction === 'next'
              ? { photos: [...photos, ...added], first, last: target }
              : { photos: [...added, ...photos], first: target, last }
          setLoaded(latest.current)
          setFailed(false)
          return added
        } catch {
          setFailed(true)
          return []
        } finally {
          delete running.current[direction]
        }
      }
      return (running.current[direction] = run())
    },
    [album.id, locale, totalPages],
  )

  const { photos, first, last } = loaded
  const hasNext = last < totalPages

  useEffect(() => {
    const el = sentinel.current
    if (!el || !hasNext || failed) return
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && void load('next'), {
      rootMargin: '1200px 0px',
    })
    observer.observe(el)
    return () => observer.disconnect()
    // `last`: observe again after every batch, in case the end is still in view.
  }, [failed, hasNext, last, load])

  /* ---------------------------------- preview ---------------------------------- */

  const [openId, setOpenId] = useState<number | null>(null)
  const openIdNow = useRef<number | null>(null)
  const pageHref = useRef('')
  const offset = (first - 1) * ALBUM_PAGE_SIZE
  const index = openId == null ? -1 : photos.findIndex((p) => p.id === openId)

  const open = useCallback(
    (id: number) => {
      const { photos: all, first: from } = latest.current
      const i = all.findIndex((p) => p.id === id)
      if (i < 0) return
      openIdNow.current = id
      setOpenId(id)
      // Link to the page that holds the photo, so the address works when shared.
      const photoPage = from + Math.floor(i / ALBUM_PAGE_SIZE)
      history.replaceState(null, '', `${albumPageUrl(album.url, photoPage)}#zdjecie-${id}`)
    },
    [album.url],
  )

  useEffect(() => {
    pageHref.current = location.pathname + location.search
    const fromHash = location.hash.match(/^#zdjecie-(\d+)$/)
    if (fromHash) open(Number(fromHash[1]))
  }, [open])

  const close = useCallback(() => {
    const id = openIdNow.current
    openIdNow.current = null
    setOpenId(null)
    history.replaceState(null, '', pageHref.current)
    // Back on the page at the photo seen last.
    const print = id == null ? null : document.getElementById(`zdjecie-${id}`)
    print?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    print?.querySelector('a')?.focus({ preventScroll: true })
  }, [])

  const step = useCallback(
    async (delta: 1 | -1) => {
      const from = openIdNow.current
      const here = latest.current.photos.findIndex((p) => p.id === from)
      if (here < 0) return
      const neighbour = latest.current.photos[here + delta]
      if (neighbour) return open(neighbour.id)
      const added = await load(delta === 1 ? 'next' : 'prev')
      // Closed or moved while loading: leave it there.
      const target = delta === 1 ? added[0] : added[added.length - 1]
      if (target && openIdNow.current === from) open(target.id)
    },
    [load, open],
  )

  useEffect(() => {
    if (index < 0) return
    if (index >= photos.length - PREVIEW_MARGIN) void load('next')
    if (index < PREVIEW_MARGIN) void load('prev')
  }, [index, load, photos.length])

  const onGridClick = (e: React.MouseEvent, id: number) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    open(id)
  }

  const loadOnClick = (direction: Direction) => (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    void load(direction)
  }

  return (
    <>
      {first > 1 && (
        <nav aria-label={labels.pagination} className="ak-more ak-more--prev">
          <a className="ak-btn ak-btn--ghost" href={albumPageUrl(album.url, first - 1)} onClick={loadOnClick('prev')} rel="prev">
            {labels.prevPage}
          </a>
        </nav>
      )}

      <ul className="ak-grid">
        {photos.map((p, i) => (
          <li id={`zdjecie-${p.id}`} key={p.id}>
            <a href={p.href} onClick={(e) => onGridClick(e, p.id)}>
              <Instax
                alt={p.alt}
                caption={
                  <>
                    {p.author ?? ' '}
                    <span className="ak-lic">{license.short}</span>
                  </>
                }
                eager={i < 6}
                photo={p.print}
                width="(max-width: 560px) 45vw, (max-width: 1000px) 30vw, 180px"
              />
            </a>
          </li>
        ))}
      </ul>

      {hasNext && (
        <nav aria-label={labels.pagination} className="ak-more" ref={sentinel}>
          {mounted && !failed ? (
            <span role="status">{labels.loading}</span>
          ) : (
            <>
              {failed && <span role="alert">{labels.loadFailed}</span>}
              <a className="ak-btn" href={albumPageUrl(album.url, last + 1)} onClick={loadOnClick('next')} rel="next">
                {labels.nextPage}
              </a>
            </>
          )}
        </nav>
      )}

      <Lightbox
        albumTitle={album.title}
        items={photos}
        index={index}
        labels={labels}
        license={license}
        number={offset + index + 1}
        onClose={close}
        onStep={step}
        reportHref={reportHref}
        total={totalPhotos}
      />
    </>
  )
}
