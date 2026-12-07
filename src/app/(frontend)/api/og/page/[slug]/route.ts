import { getPageOgData } from '@/utilities/og/data'
import { ogImageResponse } from '@/utilities/og/route'
import { ogLocaleFromRequest } from '@/utilities/og/url'

export const runtime = 'nodejs'

type Args = {
  params: Promise<{ slug: string }>
}

export async function GET(request: Request, { params }: Args) {
  const { slug } = await params
  return ogImageResponse(await getPageOgData(slug, ogLocaleFromRequest(request)))
}
