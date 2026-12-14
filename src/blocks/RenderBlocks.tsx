import React from 'react'

import { cn } from '@/utilities/ui'

import type { Page } from '@/payload-types'
import { StickerLayer, type StickerPlacement } from '@/components/TelegramSticker'

import { ArchiveBlock } from '@/blocks/ArchiveBlock/Component'
import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { ContentBlock } from '@/blocks/Content/Component'
import { MediaBlock } from '@/blocks/MediaBlock/Component'
import { FeaturesBlockComponent } from '@/blocks/Features/Component'
import { PricingBlockComponent } from '@/blocks/Pricing/Component'
import { DashboardBlockComponent } from '@/blocks/Dashboard/Component'
import { SocialBlockComponent } from '@/blocks/Social/Component'
import { PostsArchiveBlockComponent } from '@/blocks/PostsArchive/Component'
import { CrewListBlockComponent } from '@/blocks/CrewList/Component'
import { GalleryBlock } from '@/blocks/Gallery/Component'
import { RecommendedOrganizationsBlockComponent } from '@/blocks/RecommendedOrganizations/Component'
import {
  AlbumBoardBlock,
  ArchiveHeaderBlock,
  EditionOutlineBlock,
  EditionTeaserBlock,
} from '@/blocks/Archive/Components'
// Interactive blocks are code-split (see lazyClientBlocks): a page only downloads
// the client JS of the blocks it renders.
import {
  CountdownBlockComponent,
  EventBannerBlockComponent,
  FAQBlockComponent,
  FormBlock,
  ScheduleBlockComponent,
} from '@/blocks/lazyClientBlocks'

const blockComponents = {
  archive: ArchiveBlock,
  content: ContentBlock,
  cta: CallToActionBlock,
  eventBanner: EventBannerBlockComponent,
  crewList: CrewListBlockComponent,
  recommendations: RecommendedOrganizationsBlockComponent,
  gallery: GalleryBlock,
  formBlock: FormBlock,
  mediaBlock: MediaBlock,
  features: FeaturesBlockComponent,
  pricing: PricingBlockComponent,
  schedule: ScheduleBlockComponent,
  countdown: CountdownBlockComponent,
  dashboard: DashboardBlockComponent,
  faq: FAQBlockComponent,
  social: SocialBlockComponent,
  postsArchive: PostsArchiveBlockComponent,
  editionTeaser: EditionTeaserBlock,
  archiveHeader: ArchiveHeaderBlock,
  editionOutline: EditionOutlineBlock,
  albumBoard: AlbumBoardBlock,
}

/** Block types that should render full-bleed (no vertical margin wrapper). */
// The scrolling marquee block is intentionally not rendered (still in the CMS schema so
// existing pages keep validating; remove it from page layouts in the admin).
const FULL_BLEED_BLOCKS = new Set([
  'pricing',
  'eventBanner',
  'cta',
  'editionTeaser',
  'archiveHeader',
  'editionOutline',
  'albumBoard',
])

export const RenderBlocks: React.FC<{
  blocks: Page['layout'][0][]
}> = (props) => {
  const { blocks } = props

  const hasBlocks = blocks && Array.isArray(blocks) && blocks.length > 0

  if (hasBlocks) {
    return (
      <div className="divide-y divide-border">
        {blocks.map((block, index) => {
          const { blockType } = block

          if (blockType && blockType in blockComponents) {
            const Block = blockComponents[blockType as keyof typeof blockComponents]

            if (Block) {
              const fullBleed = FULL_BLEED_BLOCKS.has(blockType)
              const stickers = (block as { stickers?: StickerPlacement[] | null }).stickers
              return (
                <div
                  className={cn('fz-block', !fullBleed && 'py-4', stickers?.length && 'relative')}
                  data-block={blockType}
                  data-full-bleed={fullBleed || undefined}
                  key={index}
                >
                  <Block {...block} disableInnerContainer />
                  <StickerLayer stickers={stickers} />
                </div>
              )
            }
          }
          return null
        })}
      </div>
    )
  }

  return null
}
