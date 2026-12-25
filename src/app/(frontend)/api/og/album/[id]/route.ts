import { getAlbumOgData } from '@/utilities/og/data'
import { ogImageResponse } from '@/utilities/og/route'
import { ogLocaleFromRequest } from '@/utilities/og/url'

export const runtime = 'nodejs'

type Args = {
  params: Promise<{ id: string }>
}

export async function GET(request: Request, { params }: Args) {
  const { id } = await params
  return ogImageResponse(await getAlbumOgData(id, ogLocaleFromRequest(request)))
}
