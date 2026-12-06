import type { Metadata } from 'next/types'

import React from 'react'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getPostsListOgImageUrl } from '@/utilities/og/url'
import { getPostsFeed, type PostsFeed } from '@/utilities/getPostsFeed'
import { FuzzNewsClient } from './FuzzNewsClient'

export const dynamic = 'force-static'
export const revalidate = 600

export default async function Page() {
  let feed: PostsFeed = {
    lead: null,
    posts: [],
    categories: [],
    archivedSeasons: [],
    totalDocs: 0,
    totalPages: 1,
    page: 1,
  }

  try {
    feed = await getPostsFeed(1)
  } catch (error) {
    console.error('Error fetching posts for build:', error)
  }

  return <FuzzNewsClient {...feed} />
}

export function generateMetadata(): Metadata {
  const description =
    'Co u nas piszczy. Aktualizacje programu, nowi prowadzący, kulisy organizacji i fotorelacje z poprzednich edycji.'

  return {
    title: 'FuzzNews — Fuzzler',
    description,
    openGraph: mergeOpenGraph({
      title: 'Fuzz News — Fuzzler',
      description,
      url: '/posts',
      images: [{ url: getPostsListOgImageUrl() }],
    }),
  }
}
