import type { GalleryBlock as GalleryBlockProps } from '@/payload-types'

// Code-split client part (see blocks/lazyClientBlocks).
import { GalleryClient } from '@/blocks/lazyClientBlocks'

type Props = GalleryBlockProps & {
  className?: string
  disableInnerContainer?: boolean
}

export const GalleryBlock = ({ className, ...props }: Props) => (
  <GalleryClient className={className} {...props} />
)
