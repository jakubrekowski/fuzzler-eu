import React from 'react'

import type { Album, Contributor, Photo, Video } from '@/payload-types'
import { albumLicense } from '../licenses'
import { platformHasIcon, platformLabel, youtubeId } from '../platforms'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import type { PileAlbum } from '../data'

type Size = { url?: string | null; width?: number | null; height?: number | null }

/** The part of a photo an instax print is made of. */
export type InstaxPhoto = Pick<Photo, 'url' | 'updatedAt' | 'lqip'> & {
  sizes?: Pick<NonNullable<Photo['sizes']>, 'instax' | 'instaxSm'>
}

const url = (photo: InstaxPhoto, size?: Size | null) =>
  size?.url ? getMediaUrl(size.url, photo.updatedAt) : getMediaUrl(photo.url, photo.updatedAt)

export const authorName = (author: Photo['author'] | Album['author'] | Video['author']) =>
  author && typeof author === 'object' ? (author as Contributor).name : null

export const photoAlt = (photo: Pick<Photo, 'alt'> & Partial<Pick<Photo, 'author'>>, albumTitle?: string | null) => {
  if (photo.alt) return photo.alt
  const who = authorName(photo.author)
  return [albumTitle, who && `fot. ${who}`].filter(Boolean).join(', ')
}

/** Round rubber stamp with a platform logo and lettering along the rim. */
export const PlatformStamp: React.FC<{
  platform?: string | null
  top?: string
  bottom?: string
  color?: 'blue' | 'red' | 'green'
  style?: React.CSSProperties
}> = ({ platform, top, bottom = 'Album zewnętrzny', color = 'blue', style }) => {
  const c = { blue: 'var(--ak-stamp-blue)', red: 'var(--ak-stamp-red)', green: 'var(--ak-stamp-green)' }[color]
  return (
    <span aria-hidden="true" className="ak-pstamp" style={{ '--c': c, ...style } as React.CSSProperties}>
      <svg viewBox="0 0 120 120">
        <circle cx="60" cy="60" fill="none" r="57" stroke="currentColor" strokeWidth="3.2" />
        <circle cx="60" cy="60" fill="none" r="35" stroke="currentColor" strokeWidth="1.6" />
        <text>
          <textPath href="#ak-pt" startOffset="50%" textAnchor="middle">
            {top ?? platformLabel(platform)}
          </textPath>
        </text>
        <text dy="9">
          <textPath href="#ak-pb" startOffset="50%" textAnchor="middle">
            {bottom}
          </textPath>
        </text>
        <text fontSize="10" x="12" y="64">
          ★
        </text>
        <text fontSize="10" x="100" y="64">
          ★
        </text>
        {platformHasIcon(platform) ? (
          <svg height="40" width="40" x="40" y="40">
            <use fill="currentColor" href={`#ak-ic-${platform}`} />
          </svg>
        ) : (
          <text fontSize="22" textAnchor="middle" x="60" y="68">
            ↗
          </text>
        )}
      </svg>
    </span>
  )
}

/**
 * One instax print. The window is cropped to the instax aspect around the focal point (the
 * `instax` / `instaxSm` sizes). `width` is the rendered width in CSS px, for `sizes`.
 */
export const Instax: React.FC<{
  photo: InstaxPhoto
  alt?: string
  caption?: React.ReactNode
  stamp?: React.ReactNode
  width?: string
  eager?: boolean
  className?: string
  style?: React.CSSProperties
}> = ({ photo, alt = '', caption, stamp, width = '200px', eager, className, style }) => {
  const sm = photo.sizes?.instaxSm
  const md = photo.sizes?.instax
  const srcSet = [sm?.url && `${url(photo, sm)} ${sm.width}w`, md?.url && `${url(photo, md)} ${md.width}w`]
    .filter(Boolean)
    .join(', ')
  return (
    <figure className={`ak-instax ${className ?? ''}`} style={style}>
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP variants */}
      <img
        alt={alt}
        decoding="async"
        fetchPriority={eager ? 'high' : undefined}
        height={md?.height ?? 647}
        loading={eager ? 'eager' : 'lazy'}
        sizes={width}
        src={url(photo, md ?? sm)}
        srcSet={srcSet || undefined}
        style={photo.lqip ? { backgroundImage: `url(${photo.lqip})` } : undefined}
        width={md?.width ?? 480}
      />
      {caption && <figcaption>{caption}</figcaption>}
      {stamp}
    </figure>
  )
}

const PileCaption: React.FC<{ photo: Photo; album: Album; external: boolean }> = ({ photo, album, external }) => {
  const who = authorName(photo.author)
  const lic = external ? 'album zewn.' : albumLicense(album).short
  return (
    <>
      {album.title}
      <span className="ak-lic">{[who && `fot. ${who}`, lic].filter(Boolean).join(' · ')}</span>
    </>
  )
}

/** A pile of up to 3 different prints (fewer when the album has fewer); the top one, last in the DOM, carries the caption and, for external albums, a stamp. */
export const Pile: React.FC<{ pile: PileAlbum; width: string; eager?: boolean }> = ({ pile, width, eager }) => {
  const [top, ...rest] = pile.prints
  if (!top) {
    return (
      <span className="ak-pile">
        <span className="ak-instax">
          <span className="ak-frame" />
        </span>
      </span>
    )
  }
  const stamp = pile.external ? <PlatformStamp platform={pile.album.platform} /> : null
  return (
    <span className="ak-pile">
      {rest.reverse().map((p) => (
        <Instax key={p.id} photo={p} width={width} />
      ))}
      <Instax
        alt={photoAlt(top, pile.album.title)}
        caption={<PileCaption album={pile.album} external={pile.external} photo={top} />}
        eager={eager}
        photo={top}
        stamp={stamp}
        width={width}
      />
    </span>
  )
}

/** Poster for a video: our upload, else the YouTube thumbnail. */
export const videoPoster = (video: Video): { src: string; width: number; height: number } | null => {
  const poster = video.poster
  if (poster && typeof poster === 'object' && poster.url) {
    const s = poster.sizes?.medium ?? poster.sizes?.small
    return {
      src: getMediaUrl(s?.url ?? poster.url, poster.updatedAt),
      width: s?.width ?? poster.width ?? 960,
      height: s?.height ?? poster.height ?? 540,
    }
  }
  const yt = youtubeId(video.url)
  return yt ? { src: `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`, width: 480, height: 360 } : null
}

/** Tilts of film prints, in degrees. All differ, so films lying next to each other never match. */
const TILTS = [1.6, -1.2, 2, -2.1, 0.8]

/**
 * Wide instax with the video poster; links out to the platform. `width` is a CSS length, `index`
 * the film's place among its neighbours (picks the tilt).
 */
export const VideoPrint: React.FC<{ video: Video; index: number; width?: string }> = ({
  video,
  index,
  width = '300px',
}) => {
  const poster = videoPoster(video)
  const who = authorName(video.author)
  return (
    <a className="ak-pcell ak-video" href={video.url} rel="external noopener" target="_blank">
      <figure className="ak-instax ak-instax--wide" style={{ '--w': width, '--tilt': `${TILTS[index % TILTS.length]}deg` } as React.CSSProperties}>
        {poster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img alt={`Kadr z filmu: ${video.title}`} height={poster.height} loading="lazy" src={poster.src} width={poster.width} />
        ) : (
          <span className="ak-frame" />
        )}
        <span className="ak-play" />
        {video.duration && <span className="ak-dur">{video.duration}</span>}
        <figcaption>
          {video.title}
          <span className="ak-lic">{[who, platformLabel(video.platform)].filter(Boolean).join(' · ')}</span>
        </figcaption>
        {video.platform && video.platform !== 'other' && (
          <PlatformStamp bottom="Film zewnętrzny" color="red" platform={video.platform} />
        )}
      </figure>
      <span className="sr-only"> (otwiera się w nowej karcie)</span>
    </a>
  )
}
