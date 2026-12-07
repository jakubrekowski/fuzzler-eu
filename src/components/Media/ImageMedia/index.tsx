import NextImage from 'next/image'
import React from 'react'
import { preload } from 'react-dom'

import type { Media } from '@/payload-types'
import { cn } from '@/utilities/ui'
import { getMediaUrl } from '@/utilities/getMediaUrl'

import type { Props as MediaProps } from '../types'

/**
 * Responsive image for Payload media.
 *
 * Payload stores every upload as WebP in several widths (see `collections/Media.ts`). This
 * component lists them all in `srcset`, so the browser downloads the smallest file that is sharp
 * enough for the rendered size (`size` prop → `sizes` attribute) and screen density. The files are
 * served as they are, with no per-request optimizer, and stay cached by the browser.
 *
 * `mediaSize` caps the largest width offered (e.g. `thumbnail` for a logo). A cropped size
 * (`square`, `og`) is used on its own, because its aspect ratio differs from the original.
 */

type SizeName = keyof NonNullable<Media['sizes']>
type Candidate = { url: string; width: number; height: number }

/** Sizes that keep the original's aspect ratio, so they can stand in for each other in srcset. */
const responsiveWidths: Partial<Record<SizeName, number>> = {
  thumbnail: 300,
  small: 600,
  medium: 900,
  large: 1400,
  xlarge: 1920,
}

const fillStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  color: 'transparent',
}

const toCandidate = (file?: {
  url?: string | null
  width?: number | null
  height?: number | null
}): Candidate | null =>
  file?.url && file.width && file.height
    ? { url: file.url, width: file.width, height: file.height }
    : null

const getCandidates = (resource: Media, mediaSize?: string): Candidate[] => {
  const sizes = (resource.sizes ?? {}) as Record<string, Parameters<typeof toCandidate>[0]>

  if (mediaSize && !(mediaSize in responsiveWidths)) {
    const cropped = toCandidate(sizes[mediaSize])
    if (cropped) return [cropped]
  }

  const maxWidth = (mediaSize && responsiveWidths[mediaSize as SizeName]) || Infinity
  const all = [
    ...Object.keys(responsiveWidths).map((name) => toCandidate(sizes[name])),
    toCandidate(resource),
  ].filter((candidate): candidate is Candidate => candidate !== null)

  const unique = [...new Map(all.map((c) => [c.width, c])).values()].sort((a, b) => a.width - b.width)
  const withinCap = unique.filter((c) => c.width <= maxWidth)

  return withinCap.length ? withinCap : unique.slice(0, 1)
}

export const ImageMedia: React.FC<MediaProps> = (props) => {
  const {
    alt: altFromProps,
    fill,
    pictureClassName,
    imgClassName,
    priority,
    resource,
    size: sizeFromProps,
    src: staticSrc,
    loading: loadingFromProps,
    mediaSize,
  } = props

  // Layouts that know their rendered width pass `size`; otherwise assume the full viewport.
  const sizes = sizeFromProps || '100vw'
  const loading = loadingFromProps || (priority ? 'eager' : 'lazy')

  // Images bundled with the site (static imports) still go through next/image.
  if (staticSrc) {
    return (
      <picture className={cn(pictureClassName)}>
        <NextImage
          alt={altFromProps || ''}
          className={cn(imgClassName)}
          fill={fill}
          loading={loading}
          priority={priority}
          sizes={sizes}
          src={staticSrc}
        />
      </picture>
    )
  }

  if (!resource || typeof resource !== 'object') return null

  const alt = altFromProps || resource.alt || ''
  const candidates = getCandidates(resource, mediaSize)

  let src: string
  let srcSet: string | undefined
  let width = resource.width ?? undefined
  let height = resource.height ?? undefined

  if (candidates.length) {
    const largest = candidates[candidates.length - 1]
    src = getMediaUrl(largest.url, resource.updatedAt)
    srcSet = candidates
      .map((c) => `${getMediaUrl(c.url, resource.updatedAt)} ${c.width}w`)
      .join(', ')
    // A cropped size has its own aspect ratio.
    if (candidates.length === 1 && largest.url !== resource.url) {
      width = largest.width
      height = largest.height
    }
  } else {
    // SVG or a file without dimensions.
    src = getMediaUrl(resource.url, resource.updatedAt)
  }

  if (!src) return null

  if (priority) {
    preload(src, {
      as: 'image',
      fetchPriority: 'high',
      ...(srcSet ? { imageSrcSet: srcSet, imageSizes: sizes } : {}),
    })
  }

  return (
    <picture className={cn(pictureClassName)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized variants, see above */}
      <img
        alt={alt}
        className={cn(imgClassName)}
        decoding="async"
        fetchPriority={priority ? 'high' : undefined}
        height={fill ? undefined : height}
        loading={loading}
        sizes={srcSet ? sizes : undefined}
        src={src}
        srcSet={srcSet}
        style={fill ? fillStyle : undefined}
        width={fill ? undefined : width}
      />
    </picture>
  )
}
