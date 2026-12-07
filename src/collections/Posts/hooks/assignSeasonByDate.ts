import type { FieldHook } from 'payload'

import { findSeasonFor } from '@/utilities/seasons'

/** An empty season is filled in from the season whose date range holds the publication date. */
export const assignSeasonByDate: FieldHook = async ({ value, siblingData, originalDoc, req }) => {
  if (value) return value
  // publishedAt's own hook (later in field order) stamps "now" on first publish.
  const publishedAt =
    siblingData?.publishedAt ??
    originalDoc?.publishedAt ??
    (siblingData?._status === 'published' ? new Date().toISOString() : null)
  if (!publishedAt) return value
  const season = await findSeasonFor(String(publishedAt), req)
  return season?.id ?? value
}
