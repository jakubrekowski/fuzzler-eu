'use client'

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

import { defaultLocale, LOCALE_COOKIE, locales, type Locale } from './config'
import { getDictionary, type Dictionary } from './dictionaries'

/** Per-locale URLs of the current document, published by pages for the language switcher. */
export type LocaleAlternates = Partial<Record<Locale, string>>

type LocaleContextValue = {
  locale: Locale
  /** Languages enabled for visitors (site settings). */
  siteLocales: readonly Locale[]
  dictionary: Dictionary
  alternates: LocaleAlternates | null
  setAlternates: (value: LocaleAlternates | null) => void
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: defaultLocale,
  siteLocales: locales,
  dictionary: getDictionary(defaultLocale),
  alternates: null,
  setAlternates: () => {},
})

export const LocaleProvider: React.FC<{
  locale: Locale
  siteLocales: readonly Locale[]
  children: React.ReactNode
}> = ({ locale, siteLocales, children }) => {
  const [alternates, setAlternates] = useState<LocaleAlternates | null>(null)

  // Remember the language being read, so `/` (see proxy.ts) brings the visitor back to it.
  useEffect(() => {
    document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`
  }, [locale])
  const siteLocalesKey = siteLocales.join(',')
  const value = useMemo(
    () => ({
      locale,
      siteLocales: siteLocalesKey.split(',') as Locale[],
      dictionary: getDictionary(locale),
      alternates,
      setAlternates,
    }),
    [locale, siteLocalesKey, alternates],
  )
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}

export const useLocale = (): Locale => useContext(LocaleContext).locale

/** UI strings for the current locale. */
export const useDictionary = (): Dictionary => useContext(LocaleContext).dictionary

export const useSiteLocales = (): readonly Locale[] => useContext(LocaleContext).siteLocales

export const useLocaleAlternates = () => useContext(LocaleContext).alternates

/**
 * Rendered by a page to tell the language switcher where this document lives in each language
 * (slugs are localized, so the URL can't be derived from the current path).
 */
export const SetLocaleAlternates: React.FC<{ alternates: LocaleAlternates }> = ({ alternates }) => {
  const { setAlternates } = useContext(LocaleContext)
  const key = JSON.stringify(alternates)
  useEffect(() => {
    setAlternates(JSON.parse(key) as LocaleAlternates)
    return () => setAlternates(null)
  }, [key, setAlternates])
  return null
}
