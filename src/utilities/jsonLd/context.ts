import { cache } from 'react'

import type { Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { getServerSideURL } from '@/utilities/getURL'

import type { JsonLdContext } from './graph'

/**
 * Everything the JSON-LD builders need, loaded once per request. Site settings are read at
 * depth 1 in the visitor's locale (logo, event image and localized names), from the same
 * `global_site-settings` cache tag that the settings hook revalidates.
 */
export const getJsonLdContext = cache(async (locale: Locale): Promise<JsonLdContext> => {
  const [settings, footer] = await Promise.all([
    getCachedGlobal('site-settings', 1, locale)(),
    getCachedGlobal('footer', 1, locale)(),
  ])

  return {
    siteUrl: getServerSideURL(),
    locale,
    settings: settings?.jsonLd,
    fallbackLogo: settings?.og?.logo,
    footer,
    siteDescription: getDictionary(locale).meta.siteDescription,
  }
})
