import { getServerSideSitemap } from 'next-sitemap'
import { unstable_cache } from 'next/cache'

import { locales } from '@/i18n/config'
import { routes } from '@/i18n/paths'
import { getCollectionSitemap, localizedEntries } from '@/utilities/sitemap'

const getPagesSitemap = unstable_cache(
  async () => {
    const dateFallback = new Date().toISOString()
    const staticRoutes = [routes.posts].map((route) =>
      localizedEntries(Object.fromEntries(locales.map((l) => [l, route(l)])), dateFallback),
    )
    return [...staticRoutes.flat(), ...(await getCollectionSitemap('pages'))]
  },
  ['pages-sitemap'],
  {
    tags: ['pages-sitemap'],
  },
)

export async function GET() {
  const sitemap = await getPagesSitemap()

  return getServerSideSitemap(sitemap)
}
