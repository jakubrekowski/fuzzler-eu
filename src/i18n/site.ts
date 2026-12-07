import { getCachedGlobal } from '@/utilities/getGlobals'

import { defaultLocale, locales, type Locale } from './config'

/**
 * Languages enabled for visitors (Ustawienia witryny → Języki), in the order of `locales`.
 * Content stays localized in every configured locale; this only controls the public site.
 * Falls back to every locale when the setting is missing.
 */
export const getSiteLocales = async (): Promise<Locale[]> => {
  const settings = await getCachedGlobal('site-settings', 0)()
  const chosen: readonly string[] = settings?.siteLanguages ?? []
  const enabled = locales.filter((locale) => chosen.includes(locale))
  return enabled.length ? enabled : [...locales]
}

/** Main language of the public site: the default locale when enabled, else the first enabled one. */
export const primarySiteLocale = (siteLocales: readonly Locale[]): Locale =>
  siteLocales.includes(defaultLocale) ? defaultLocale : siteLocales[0]!
