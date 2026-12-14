import { getServerSideSitemap } from 'next-sitemap'
import { unstable_cache } from 'next/cache'

import { locales } from '@/i18n/config'
import { routes } from '@/i18n/paths'
import { getSiteLocales } from '@/i18n/site'
import { getAlbumSitemap, getCollectionSitemap, localizedEntries } from '@/utilities/sitemap'

const getPagesSitemap = unstable_cache(
  async () => {
    const dateFallback = new Date().toISOString()
    const siteLocales = await getSiteLocales()
    const staticRoutes = [routes.posts].map((route) =>
      localizedEntries(Object.fromEntries(locales.map((l) => [l, route(l)])), dateFallback, siteLocales),
    )
    return [
      ...staticRoutes.flat(),
      ...(await getCollectionSitemap('pages')),
      ...(await getAlbumSitemap()),
    ]
  },
  ['pages-sitemap'],
  {
    // Site settings choose the languages listed.
    tags: ['pages-sitemap', 'global_site-settings'],
  },
)

export async function GET() {
  const sitemap = await getPagesSitemap()

  return getServerSideSitemap(sitemap)
}
