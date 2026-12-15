'use client'

import React, { useEffect, useRef } from 'react'

import type { GalleryPhoto } from '../galleryPhoto'

export type LightboxLabels = {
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
  /** With `{n}` and `{total}`. */
  photoOf: string
}

/** Photo preview: a <dialog> with author and licence; arrow keys move between photos. */
export const Lightbox: React.FC<{
  items: GalleryPhoto[]
  /** Open photo in `items`, -1 when closed. */
  index: number
  /** Its number in the whole album, from 1. */
  number: number
  total: number
  albumTitle: string
  license: { label: string; url: string | null }
  reportHref: string
  labels: LightboxLabels
  onStep: (delta: 1 | -1) => void
  onClose: () => void
}> = ({ items, index, number, total, albumTitle, license, reportHref, labels, onStep, onClose }) => {
  const dialog = useRef<HTMLDialogElement>(null)
  const it = items[index] ?? null
  const isOpen = Boolean(it)

  useEffect(() => {
    if (isOpen && !dialog.current?.open) dialog.current?.showModal()
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') onStep(1)
      if (e.key === 'ArrowLeft') onStep(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onStep])

  const before = items[index - 1]
  const after = isOpen ? items[index + 1] : undefined
  useEffect(() => {
    // Warm the neighbours so arrows feel instant.
    for (const near of [before, after]) {
      if (!near) continue
      const img = new Image()
      img.sizes = '(max-width: 1000px) 92vw, 860px'
      if (near.srcSet) img.srcset = near.srcSet
      img.src = near.src
    }
  }, [before, after])

  return (
    <dialog aria-label={it ? it.alt : albumTitle} className="ak-lb" onClose={onClose} ref={dialog}>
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
                {license.url ? (
                  <a href={license.url} rel="license noopener" target="_blank">
                    {license.label}
                  </a>
                ) : (
                  license.label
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
              <button className="ak-btn ak-btn--ghost" disabled={number <= 1} onClick={() => onStep(-1)} type="button">
                {labels.prev}
              </button>
              <button
                className="ak-btn ak-btn--ghost"
                disabled={number >= total}
                onClick={() => onStep(1)}
                type="button"
              >
                {labels.next}
              </button>
            </div>
            <p className="ak-lb__report">
              {labels.photoOf.replace('{n}', String(number)).replace('{total}', String(total))} · {labels.report} <a href={reportHref}>{labels.reportLink}</a>
            </p>
          </div>
          <button aria-label={labels.close} className="ak-lb__close" onClick={() => dialog.current?.close()} type="button">
            ×
          </button>
        </div>
      )}
    </dialog>
  )
}
