import type React from 'react'
import type { Page, Post } from '@/payload-types'

import { getCachedDocument } from '@/utilities/getDocument'
import { getCachedRedirects } from '@/utilities/getRedirects'
import { docPath, localizePath } from '@/i18n/paths'
import { getRequestLocale } from '@/i18n/server'
import { notFound, redirect } from 'next/navigation'

interface Props {
  disableNotFound?: boolean
  url: string
  /**
   * Path as it looked before URLs got a locale prefix (`/old-page`). Redirects created back then
   * use it in their `from` field; they keep working for the default locale.
   */
  legacyUrl?: string
}

/* This component helps us with SSR based dynamic redirects */
export const PayloadRedirects: React.FC<Props> = async ({ disableNotFound, url, legacyUrl }) => {
  const locale = getRequestLocale()
  const redirects = await getCachedRedirects()()

  const redirectItem =
    redirects.find((redirect) => redirect.from === url) ??
    (legacyUrl ? redirects.find((redirect) => redirect.from === legacyUrl) : undefined)

  if (redirectItem) {
    const target = redirectItem.to?.url
    if (target) {
      // Relative targets without a locale prefix point into the current language.
      const isRelative = target.startsWith('/') && !target.startsWith('//')
      redirect(isRelative && !/^\/(pl|en)(\/|$)/.test(target) ? localizePath(locale, target) : target)
    }

    const reference = redirectItem.to?.reference
    let slug: string | null | undefined

    if (reference && typeof reference.value !== 'object') {
      const document = (await getCachedDocument(
        reference.relationTo,
        String(reference.value),
        locale,
      )()) as Page | Post
      slug = document?.slug
    } else if (reference && typeof reference.value === 'object') {
      slug = reference.value?.slug
    }

    const redirectUrl = docPath(locale, reference?.relationTo, slug)
    if (redirectUrl) redirect(redirectUrl)
  }

  if (disableNotFound) return null

  notFound()
}
