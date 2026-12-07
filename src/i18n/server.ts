import { cache } from 'react'

import { defaultLocale, isLocale, type Locale } from './config'
import { getDictionary } from './dictionaries'

/**
 * Request-scoped locale for Server Components. Pages and layouts call `setRequestLocale` with
 * their `[locale]` param; nested server components (blocks, heroes, header…) read it with
 * `getRequestLocale` instead of having it drilled through props.
 */
const store = cache(() => ({ locale: defaultLocale as Locale }))

export const setRequestLocale = (locale: string): Locale => {
  const value = isLocale(locale) ? locale : defaultLocale
  store().locale = value
  return value
}

export const getRequestLocale = (): Locale => store().locale

export const getServerDictionary = () => getDictionary(getRequestLocale())
