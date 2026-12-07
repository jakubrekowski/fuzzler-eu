import { getServerSideSitemap } from 'next-sitemap'
import { unstable_cache } from 'next/cache'

import { getCollectionSitemap } from '@/utilities/sitemap'

const getPostsSitemap = unstable_cache(async () => getCollectionSitemap('posts'), ['posts-sitemap'], {
  tags: ['posts-sitemap'],
})

export async function GET() {
  const sitemap = await getPostsSitemap()

  return getServerSideSitemap(sitemap)
}
