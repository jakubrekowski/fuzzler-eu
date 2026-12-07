import { Post } from '@/payload-types'

import { defaultLocale, localeTags, type Locale } from '@/i18n/config'

/**
 * Formats an array of populatedAuthors from Posts into a list in the given language:
 * "Ala i Ola" / "Ala and Ola", "Ala, Ola i Ela" / "Ala, Ola, and Ela".
 */
export const formatAuthors = (
  authors: NonNullable<NonNullable<Post['populatedAuthors']>[number]>[],
  locale: Locale = defaultLocale,
) => {
  // Ensure we don't have any authors without a name
  const authorNames = authors.map((author) => author.name).filter((n): n is string => Boolean(n))

  return new Intl.ListFormat(localeTags[locale], { style: 'long', type: 'conjunction' }).format(
    authorNames,
  )
}
