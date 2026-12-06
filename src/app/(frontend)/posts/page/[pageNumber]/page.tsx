import type { Metadata } from 'next/types'

import React from 'react'
import { notFound, redirect } from 'next/navigation'
import { getPostsFeed, POSTS_PER_PAGE } from '@/utilities/getPostsFeed'
import { currentPostsWhere } from '@/utilities/seasons'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { FuzzNewsClient } from '../../FuzzNewsClient'

export const revalidate = 600

type Args = {
  params: Promise<{
    pageNumber: string
  }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { pageNumber } = await paramsPromise
  const page = Number(pageNumber)

  if (!Number.isInteger(page) || page < 1) notFound()
  if (page === 1) redirect('/posts')

  const feed = await getPostsFeed(page).catch((error) => {
    console.error('Error fetching posts for pagination:', error)
    return null
  })
  if (!feed || page > feed.totalPages) notFound()

  return <FuzzNewsClient {...feed} />
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { pageNumber } = await paramsPromise
  return {
    title: `FuzzNews — strona ${pageNumber || ''} | Fuzzler`,
  }
}

export async function generateStaticParams() {
  try {
    const payload = await getPayload({ config: configPromise })
    const { totalDocs } = await payload.count({
      collection: 'posts',
      overrideAccess: false,
      where: currentPostsWhere(),
    })

    // The newest post is the lead on page 1 and not part of the paged list.
    const totalPages = Math.ceil(Math.max(0, totalDocs - 1) / POSTS_PER_PAGE)
    const pages: { pageNumber: string }[] = []
    for (let i = 2; i <= totalPages; i++) pages.push({ pageNumber: String(i) })
    return pages
  } catch {
    return []
  }
}
