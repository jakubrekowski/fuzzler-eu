import { getPostsListOgData } from '@/utilities/og/data'
import { ogImageResponse } from '@/utilities/og/route'
import { ogLocaleFromRequest } from '@/utilities/og/url'

export const runtime = 'nodejs'

export async function GET(request: Request) {
  return ogImageResponse(await getPostsListOgData(ogLocaleFromRequest(request)))
}
