import type { Metadata } from 'next/types'

import { CollectionArchive } from '@/components/CollectionArchive'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import { Search } from '@/search/Component'
import PageClient from './page.client'
import { CardPostData } from '@/components/Card'
import { ThemeDecor } from '@/themes/decor'

type Args = {
  searchParams: Promise<{
    q: string
  }>
}
export default async function Page({ searchParams: searchParamsPromise }: Args) {
  const { q: query } = await searchParamsPromise
  let posts: any = { docs: [], totalDocs: 0 }
  try {
    const payload = await getPayload({ config: configPromise })
    posts = await payload.find({
      collection: 'search',
      depth: 1,
      limit: 12,
      select: {
        title: true,
        slug: true,
        categories: true,
        meta: true,
      },
      // pagination: false reduces overhead if you don't need totalDocs
      pagination: false,
      ...(query
        ? {
            where: {
              or: [
                {
                  title: {
                    like: query,
                  },
                },
                {
                  'meta.description': {
                    like: query,
                  },
                },
                {
                  'meta.title': {
                    like: query,
                  },
                },
                {
                  slug: {
                    like: query,
                  },
                },
              ],
            },
          }
        : {}),
    })
  } catch (error) {
    console.error('Error fetching search results for build:', error)
  }

  return (
    <>
      <PageClient />
      <section className="relative isolate overflow-hidden bg-brand-glow border-b border-veil/10">
        <ThemeDecor slot="hero" />
        <div className="container pt-below-header pb-14">
          <h1 className="h-section">
            Szu<span className="text-orange">kaj</span>
          </h1>
          <div className="mt-8 max-w-[40rem]">
            <Search />
          </div>
        </div>
      </section>

      <div className="py-16 pb-24">
        {posts.totalDocs > 0 ? (
          <CollectionArchive posts={posts.docs as CardPostData[]} />
        ) : (
          <div className="container">
            <p className="h-item">Brak wyników</p>
            <p className="mt-3 text-cream-dim">Spróbuj innej frazy.</p>
          </div>
        )}
      </div>
    </>
  )
}

export function generateMetadata(): Metadata {
  return {
    title: `Szukaj · Fuzzler`,
  }
}
