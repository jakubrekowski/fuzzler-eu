import { localeTags, type Locale } from './config'

const tag = (locale: Locale) => localeTags[locale]

export const formatDate = (
  locale: Locale,
  value: string | number | Date | null | undefined,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' },
): string => {
  if (!value) return ''
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(tag(locale), options).format(date)
}

export const formatNumber = (locale: Locale, value: number, options?: Intl.NumberFormatOptions) =>
  new Intl.NumberFormat(tag(locale), options).format(value)

/**
 * Picks a plural form with `Intl.PluralRules`. `forms` is keyed by CLDR category; Polish uses
 * one/few/many, English one/other. Missing categories fall back to `other`, then `many`.
 */
export const pluralize = (
  locale: Locale,
  n: number,
  forms: Partial<Record<Intl.LDMLPluralRule, string>>,
): string => {
  const category = new Intl.PluralRules(tag(locale)).select(n)
  return forms[category] ?? forms.other ?? forms.many ?? forms.one ?? ''
}
