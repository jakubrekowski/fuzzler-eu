import type { Metadata } from 'next/types'

import { CollectionArchive } from '@/components/CollectionArchive'
import { PageRange } from '@/components/PageRange'
import { Pagination } from '@/components/Pagination'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import PageClient from './page.client'
import { notFound } from 'next/navigation'
import type { Post } from '@/payload-types'
import { publishedPostsWhere } from '@/utilities/publishedPosts'
import { ThemeDecor } from '@/themes/decor'

export const revalidate = 600

type Args = {
  params: Promise<{
    pageNumber: string
  }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { pageNumber } = await paramsPromise
  const sanitizedPageNumber = Number(pageNumber)

  if (!Number.isInteger(sanitizedPageNumber)) notFound()

  let posts: { docs: Post[]; page?: number; totalDocs: number; totalPages: number } = {
    docs: [],
    page: 1,
    totalDocs: 0,
    totalPages: 1,
  }

  try {
    const payload = await getPayload({ config: configPromise })
    posts = await payload.find({
      collection: 'posts',
      depth: 1,
      limit: 12,
      page: sanitizedPageNumber,
      overrideAccess: false,
      where: publishedPostsWhere(),
    })
  } catch (error) {
    console.error('Error fetching posts for pagination:', error)
  }

  return (
    <div className="pb-24">
      <PageClient />
      <section className="relative isolate overflow-hidden bg-brand-glow mb-14 border-b border-veil/10">
        <ThemeDecor slot="hero" />
        <div className="container pt-below-header pb-14">
          <h1 className="h-section">
            Fuzz<span className="text-orange">News</span>
          </h1>
        </div>
      </section>

      <div className="container mb-10">
        <PageRange
          collection="posts"
          currentPage={posts.page}
          limit={12}
          totalDocs={posts.totalDocs}
        />
      </div>

      <CollectionArchive posts={posts.docs} />

      <div className="container">
        {posts?.page && posts?.totalPages > 1 && (
          <Pagination page={posts.page} totalPages={posts.totalPages} />
        )}
      </div>
    </div>
  )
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
      where: publishedPostsWhere(),
    })

    const totalPages = Math.ceil(totalDocs / 10)

    const pages: { pageNumber: string }[] = []

    for (let i = 1; i <= totalPages; i++) {
      pages.push({ pageNumber: String(i) })
    }

    return pages
  } catch (error) {
    return []
  }
}
