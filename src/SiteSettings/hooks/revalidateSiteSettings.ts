import type { GlobalAfterChangeHook } from 'payload'

import { revalidateTag } from 'next/cache'
import { invalidatePublicCache } from '@/utilities/cache/invalidatePublicCache'
import { inAllLocales } from '@/utilities/cache/localizedPaths'

export const revalidateSiteSettings: GlobalAfterChangeHook = async ({ doc, req: { payload, context } }) => {
  if (!context.disableRevalidate) {
    payload.logger.info('Revalidating site settings')

    revalidateTag('global_site-settings', 'max')
    await invalidatePublicCache({ paths: inAllLocales('/'), purgeEverything: true })
  }

  return doc
}
