import React from 'react'

import type { Page } from '@/payload-types'
import { StickerLayer } from '@/components/TelegramSticker'

import { HighImpactHero } from '@/heros/HighImpact'
import { LowImpactHero } from '@/heros/LowImpact'
import { MediumImpactHero } from '@/heros/MediumImpact'
import { HomeHero } from '@/heros/HomeHero'
import { SubPageHero } from '@/heros/SubPageHero'
import { ArchiveHero } from '@/heros/ArchiveHero'

const heroes = {
  highImpact: HighImpactHero,
  lowImpact: LowImpactHero,
  mediumImpact: MediumImpactHero,
  home: HomeHero,
  subPage: SubPageHero,
  archive: ArchiveHero,
}

export const RenderHero: React.FC<Page['hero']> = (props) => {
  const { type } = props || {}

  if (!type || type === 'none') return null

  const HeroToRender = heroes[type]

  if (!HeroToRender) return null

  if (!props.stickers?.length) return <HeroToRender {...props} />

  return (
    <div className="relative">
      <HeroToRender {...props} />
      <StickerLayer stickers={props.stickers} />
    </div>
  )
}
