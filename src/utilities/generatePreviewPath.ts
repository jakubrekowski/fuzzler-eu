import type { PreviewSearchParams } from '@/app/(frontend)/next/preview/route'
import type { CollectionSlug, PayloadRequest } from 'payload'

import { toLocale } from '@/i18n/config'
import { docPath } from '@/i18n/paths'

type Props = {
  collection: Extract<CollectionSlug, 'pages' | 'posts'>
  slug?: string | null
  /** Document id: lets the preview route resolve the URL when this locale has no slug yet. */
  id?: number | string | null
  /** Content locale being edited in the admin. */
  locale?: string | null
  req: PayloadRequest
}

export const generatePreviewPath = ({ collection, slug, id, locale: localeParam }: Props) => {
  const locale = toLocale(localeParam)
  const path = slug ? docPath(locale, collection, slug) : null

  if (!path && (id === undefined || id === null)) {
    return null
  }

  const params: PreviewSearchParams = {
    path: path ?? '',
    previewSecret: process.env.PREVIEW_SECRET || '',
    ...(id !== undefined && id !== null
      ? { collection, id: String(id), locale }
      : {}),
  }

  return `/next/preview?${new URLSearchParams(params).toString()}`
}
