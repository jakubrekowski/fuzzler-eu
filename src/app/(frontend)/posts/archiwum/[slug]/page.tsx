import type { Metadata } from 'next/types'

import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

import PageClient from '../../page.client'
import { HighlightedText } from '@/components/HighlightedText'
import { POST_GRID_CLASS, PostTeaser } from '@/components/PostTeaser'
import { Sticker } from '@/components/ui/sticker'
import { ThemeDecor } from '@/themes/decor'
import { postsCountPl } from '@/utilities/plural'
import { formatSeasonRange, getSeasonFeed } from '@/utilities/getPostsFeed'

export const revalidate = 600

type Args = { params: Promise<{ slug: string }> }

export default async function SeasonArchivePage({ params }: Args) {
  const { slug } = await params
  const feed = await getSeasonFeed(decodeURIComponent(slug)).catch(() => null)
  if (!feed || !feed.season.archived) notFound()

  const { season, posts } = feed
  const range = formatSeasonRange(season)

  return (
    <>
      <PageClient />
      <section className="isolate relative overflow-hidden border-b border-veil/10 bg-brand-glow pt-[calc(var(--header-h)+4rem)] pb-16">
        <ThemeDecor slot="hero" />
        <div className="container">
          <nav className="meta mb-6 flex items-center gap-2" aria-label="Okruszki">
            <Link href="/" className="transition-colors hover:text-orange">
              Fuzzler
            </Link>
            <span aria-hidden>/</span>
            <Link href="/posts" className="transition-colors hover:text-orange">
              Wieści
            </Link>
            <span aria-hidden>/</span>
            <span className="text-cream">Archiwum</span>
          </nav>

          <Sticker color="white" rotate={-3}>
            Archiwum
          </Sticker>
          <h1 className="mt-6 font-rajdhani text-[clamp(56px,9vw,120px)] font-bold uppercase leading-[0.9] tracking-tight">
            <HighlightedText>{season.title}</HighlightedText>
          </h1>
          <ul className="meta mt-6 flex flex-wrap gap-y-1">
            {range && <li className="mr-4 border-r border-veil/15 pr-4">{range}</li>}
            <li>{postsCountPl(posts.length)}</li>
          </ul>
        </div>
      </section>

      <div className="container py-14 md:py-20">
        {posts.length > 0 ? (
          <div className={POST_GRID_CLASS}>
            {posts.map((post) => (
              <PostTeaser key={post.id} post={post} showSeason={false} />
            ))}
          </div>
        ) : (
          <p className="border-y border-veil/10 py-20 text-center text-cream-dim">
            Ten sezon nie ma jeszcze wpisów.
          </p>
        )}

        <div className="mt-16">
          <Link href="/posts" className="meta transition-colors hover:text-orange">
            Wróć do bieżących wieści
          </Link>
        </div>
      </div>
    </>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const feed = await getSeasonFeed(decodeURIComponent(slug)).catch(() => null)
  const title = feed?.season.title ?? 'Archiwum'
  return {
    title: `${title} — archiwum wieści | Fuzzler`,
    description: `Wpisy z edycji ${title}.`,
  }
}

export async function generateStaticParams() {
  try {
    const payload = await getPayload({ config: configPromise })
    const { docs } = await payload.find({
      collection: 'seasons',
      depth: 0,
      limit: 100,
      where: { archived: { equals: true } },
      select: { slug: true },
    })
    return docs.map((s) => ({ slug: s.slug }))
  } catch {
    return []
  }
}
