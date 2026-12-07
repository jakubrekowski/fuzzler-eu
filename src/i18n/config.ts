/**
 * Site locales. Shared by Payload (content localization) and the Next.js frontend (routing,
 * UI dictionaries). Keep this file free of server-only imports — it's used by `proxy.ts` and
 * client components too.
 */
export const locales = ['pl', 'en'] as const

export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = 'pl'

export const localeLabels: Record<Locale, string> = {
  pl: 'Polski',
  en: 'English',
}

/** BCP 47 tags for `Intl` formatting and `og:locale`-style metadata. */
export const localeTags: Record<Locale, string> = {
  pl: 'pl-PL',
  en: 'en-GB',
}

export const ogLocales: Record<Locale, string> = {
  pl: 'pl_PL',
  en: 'en_GB',
}

/** Cookie remembering the visitor's language choice (read by `proxy.ts` on `/`). */
export const LOCALE_COOKIE = 'NEXT_LOCALE'

export const isLocale = (value: unknown): value is Locale =>
  typeof value === 'string' && (locales as readonly string[]).includes(value)

export const toLocale = (value: unknown): Locale => (isLocale(value) ? value : defaultLocale)
