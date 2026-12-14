'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'

export type LightboxItem = {
  id: number
  src: string
  srcSet?: string
  width?: number | null
  height?: number | null
  alt: string
  author?: string | null
  license: string
  licenseUrl?: string | null
  date?: string | null
  original: string
  file?: string | null
}

type Labels = {
  close: string
  author: string
  album: string
  date: string
  file: string
  license: string
  download: string
  prev: string
  next: string
  report: string
  reportLink: string
  photoOf: (n: number, total: number) => string
}

/**
 * Photo preview for an album page. Without JS every print links to the full-size file; with JS
 * the click opens a <dialog> with author and licence, arrow keys move between photos and the
 * URL hash (#zdjecie-<id>) makes a photo linkable.
 */
export const Lightbox: React.FC<{
  gridId: string
  items: LightboxItem[]
  albumTitle: string
  reportHref: string
  labels: Omit<Labels, 'photoOf'> & { photoOf: string }
}> = ({ gridId, items, albumTitle, reportHref, labels }) => {
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState<number | null>(null)

  const open = useCallback((i: number) => {
    setIndex(i)
    if (!dialog.current?.open) dialog.current?.showModal()
    history.replaceState(null, '', `#zdjecie-${items[i].id}`)
  }, [items])

  const close = useCallback(() => {
    dialog.current?.close()
  }, [])

  useEffect(() => {
    const grid = document.getElementById(gridId)
    if (!grid) return
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[data-lb]')
      if (!a) return
      e.preventDefault()
      open(Number(a.dataset.lb))
    }
    grid.addEventListener('click', onClick)

    const fromHash = location.hash.match(/^#zdjecie-(\d+)$/)
    if (fromHash) {
      const i = items.findIndex((it) => it.id === Number(fromHash[1]))
      if (i >= 0) open(i)
    }
    return () => grid.removeEventListener('click', onClick)
  }, [gridId, items, open])

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    const onClose = () => {
      setIndex(null)
      if (location.hash.startsWith('#zdjecie-')) history.replaceState(null, '', location.pathname + location.search)
    }
    d.addEventListener('close', onClose)
    return () => d.removeEventListener('close', onClose)
  }, [])

  const step = useCallback(
    (delta: number) => {
      if (index == null) return
      const next = index + delta
      if (next >= 0 && next < items.length) open(next)
    },
    [index, items.length, open],
  )

  useEffect(() => {
    if (index == null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    // Warm the neighbours so arrows feel instant.
    for (const n of [index - 1, index + 1]) {
      const it = items[n]
      if (it) {
        const img = new Image()
        if (it.srcSet) img.srcset = it.srcSet
        img.sizes = '(max-width: 1000px) 92vw, 860px'
        img.src = it.src
      }
    }
    return () => window.removeEventListener('keydown', onKey)
  }, [index, items, step])

  const it = index != null ? items[index] : null
  const photoOf = (n: number, total: number) => labels.photoOf.replace('{n}', String(n)).replace('{total}', String(total))

  return (
    <dialog aria-label={it ? it.alt : albumTitle} className="ak-lb" ref={dialog}>
      {it && (
        <div className="ak-lb__in">
          <div className="ak-lb__big">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt={it.alt}
              height={it.height ?? undefined}
              sizes="(max-width: 1000px) 92vw, 860px"
              src={it.src}
              srcSet={it.srcSet}
              width={it.width ?? undefined}
            />
          </div>
          <div className="ak-lb__side">
            <h2>{it.alt || albumTitle}</h2>
            <span className="ak-stamp">{it.license}</span>
            <dl>
              {it.author && (
                <>
                  <dt>{labels.author}</dt>
                  <dd>{it.author}</dd>
                </>
              )}
              <dt>{labels.album}</dt>
              <dd>{albumTitle}</dd>
              {it.date && (
                <>
                  <dt>{labels.date}</dt>
                  <dd>{it.date}</dd>
                </>
              )}
              <dt>{labels.license}</dt>
              <dd>
                {it.licenseUrl ? (
                  <a href={it.licenseUrl} rel="license noopener" target="_blank">
                    {it.license}
                  </a>
                ) : (
                  it.license
                )}
              </dd>
              {it.file && (
                <>
                  <dt>{labels.file}</dt>
                  <dd>{it.file}</dd>
                </>
              )}
            </dl>
            <a className="ak-btn" download href={it.original}>
              {labels.download}
            </a>
            <div className="ak-lb__nav">
              <button className="ak-btn ak-btn--ghost" disabled={index === 0} onClick={() => step(-1)} type="button">
                {labels.prev}
              </button>
              <button
                className="ak-btn ak-btn--ghost"
                disabled={index === items.length - 1}
                onClick={() => step(1)}
                type="button"
              >
                {labels.next}
              </button>
            </div>
            <p className="ak-lb__report">
              {photoOf(index! + 1, items.length)} · {labels.report} <a href={reportHref}>{labels.reportLink}</a>
            </p>
          </div>
          <button aria-label={labels.close} className="ak-lb__close" onClick={close} type="button">
            ×
          </button>
        </div>
      )}
    </dialog>
  )
}
