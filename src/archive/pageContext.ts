import { cache } from 'react'

import type { Locale } from '@/i18n/config'
import type { PageSkin } from './pageTree'

export type PageContext = {
  /** Page being rendered (absent for the placeholder home page). */
  id?: number
  locale: Locale
  draft: boolean
  skin: PageSkin
}

/**
 * Request-scoped info about the page being rendered, for blocks that depend on where they are
 * placed (the edition page they sit on, the edition tabs). Server components can't use React
 * context, so the route stores it here before rendering the blocks.
 */
const store = cache((): { current: PageContext | null } => ({ current: null }))

export const setPageContext = (ctx: PageContext) => {
  store().current = ctx
}

export const getPageContext = (): PageContext | null => store().current
