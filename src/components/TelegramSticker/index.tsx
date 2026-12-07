import React from 'react'

import type { Sticker as StickerDoc } from '@/payload-types'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { cn } from '@/utilities/ui'

export type StickerPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'left' | 'right'
export type StickerSize = 'sm' | 'md' | 'lg'

export type StickerPlacement = {
  id?: string | null
  sticker?: number | StickerDoc | null
  position?: StickerPosition | null
  size?: StickerSize | null
  rotation?: number | null
}

const sizeClasses: Record<StickerSize, string> = {
  sm: 'w-16 sm:w-20 lg:w-24',
  md: 'w-20 sm:w-28 lg:w-32',
  lg: 'w-28 sm:w-36 lg:w-44',
}

/*
 * Corners sit on the section's top/bottom edge, half over the neighbour — like a sticker
 * slapped across a seam. Side positions poke out past the page edge (the layer clips x).
 */
const positionClasses: Record<StickerPosition, string> = {
  'top-left': 'left-[4%] top-0 -translate-y-1/2',
  'top-right': 'right-[4%] top-0 -translate-y-1/2',
  'bottom-left': 'left-[4%] bottom-0 translate-y-1/2',
  'bottom-right': 'right-[4%] bottom-0 translate-y-1/2',
  left: 'left-0 top-1/2 -translate-y-1/2 -translate-x-[60%]',
  right: 'right-0 top-1/2 -translate-y-1/2 translate-x-[60%]',
}

/** One Telegram-style sticker: image or looping alpha WebM, with an optional die-cut outline. */
export function TelegramSticker({
  sticker,
  size = 'md',
  rotation = -8,
  className,
}: {
  sticker: StickerDoc
  size?: StickerSize
  rotation?: number
  className?: string
}) {
  const src = getMediaUrl(sticker.url, sticker.updatedAt)
  if (!src) return null

  const shared = {
    className: cn('tg-sticker block h-auto w-full select-none', className),
    'data-outline': sticker.outline === false ? 'false' : 'true',
    'data-size': size,
    style: { rotate: `${rotation}deg` },
    draggable: false,
  } as const

  if (sticker.mimeType?.startsWith('video/')) {
    return (
      <video
        {...shared}
        src={src}
        width={sticker.width ?? 512}
        height={sticker.height ?? 512}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        aria-hidden="true"
      />
    )
  }

  return (
    // Plain <img>: stickers are small originals (incl. animated GIF/WebP) that the image
    // optimizer would re-encode or flatten.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...shared}
      src={src}
      alt=""
      width={sticker.width ?? 512}
      height={sticker.height ?? 512}
      loading="lazy"
      decoding="async"
    />
  )
}

/**
 * Absolutely positioned stickers for a section. Render inside a `relative` wrapper around the
 * section; stickers paint above neighbouring sections and never cause horizontal scroll.
 */
export function StickerLayer({ stickers }: { stickers?: StickerPlacement[] | null }) {
  const items = (stickers ?? []).filter(
    (item): item is StickerPlacement & { sticker: StickerDoc } =>
      Boolean(item?.sticker && typeof item.sticker === 'object'),
  )
  if (items.length === 0) return null

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 overflow-x-clip">
      {items.map((item, i) => {
        const size = item.size ?? 'md'
        return (
          <div
            key={item.id ?? i}
            className={cn(
              'pointer-events-auto absolute',
              sizeClasses[size],
              positionClasses[item.position ?? 'bottom-right'],
            )}
          >
            <TelegramSticker sticker={item.sticker} size={size} rotation={item.rotation ?? -8} />
          </div>
        )
      })}
    </div>
  )
}
