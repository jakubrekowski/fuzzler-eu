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
import { formatSeasonRange, getSeasonFeed } from '@/utilities/getPostsFeed'
import { localeAlternates } from '@/utilities/generateMeta'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getSeasonOgImageUrl } from '@/utilities/og/url'
import { getSiteLocales } from '@/i18n/site'
import { isLocale, locales, ogLocales } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { routes } from '@/i18n/paths'
import { setRequestLocale } from '@/i18n/server'

export const revalidate = 600

type Args = { params: Promise<{ locale: string; slug: string }> }

export default async function SeasonArchivePage({ params }: Args) {
  const { locale: localeParam, slug } = await params
  const locale = setRequestLocale(localeParam)
  const t = getDictionary(locale)
  const feed = await getSeasonFeed(decodeURIComponent(slug), locale).catch(() => null)
  if (!feed || !feed.season.archived) notFound()

  const { season, posts } = feed
  const range = formatSeasonRange(season, locale)

  return (
    <>
      <PageClient />
      <section className="isolate relative overflow-hidden border-b border-veil/10 bg-brand-glow pt-[calc(var(--header-h)+4rem)] pb-16">
        <ThemeDecor slot="hero" />
        <div className="container">
          <nav className="meta mb-6 flex items-center gap-2" aria-label={t.common.breadcrumbs}>
            <Link href={routes.home(locale)} className="transition-colors hover:text-orange">
              Fuzzler
            </Link>
            <span aria-hidden>/</span>
            <Link href={routes.posts(locale)} className="transition-colors hover:text-orange">
              {t.common.news}
            </Link>
            <span aria-hidden>/</span>
            <span className="text-cream">{t.seasons.archive}</span>
          </nav>

          <Sticker color="white" rotate={-3}>
            {t.seasons.archive}
          </Sticker>
          <h1 className="mt-6 font-rajdhani text-[clamp(56px,9vw,120px)] font-bold uppercase leading-[0.9] tracking-tight">
            <HighlightedText>{season.title}</HighlightedText>
          </h1>
          <ul className="meta mt-6 flex flex-wrap gap-y-1">
            {range && <li className="mr-4 border-r border-veil/15 pr-4">{range}</li>}
            <li>{t.posts.count(posts.length)}</li>
          </ul>
        </div>
      </section>

      <div className="container py-14 md:py-20">
        {posts.length > 0 ? (
          <div className={POST_GRID_CLASS}>
            {posts.map((post) => (
              <PostTeaser key={post.id} post={post} showSeason={false} locale={locale} />
            ))}
          </div>
        ) : (
          <p className="border-y border-veil/10 py-20 text-center text-cream-dim">
            {t.seasons.empty}
          </p>
        )}

        <div className="mt-16">
          <Link href={routes.posts(locale)} className="meta transition-colors hover:text-orange">
            {t.seasons.backToCurrent}
          </Link>
        </div>
      </div>
    </>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { locale: localeParam, slug } = await params
  const locale = setRequestLocale(localeParam)
  const t = getDictionary(locale)
  const decoded = decodeURIComponent(slug)
  const feed = await getSeasonFeed(decoded, locale).catch(() => null)
  const title = feed?.season.title ?? t.seasons.archive
  const metaTitle = `${title} — ${t.seasons.metaTitleSuffix} | Fuzzler`
  const description = t.seasons.metaDescription(title)
  return {
    title: metaTitle,
    description,
    openGraph: mergeOpenGraph({
      title: metaTitle,
      description,
      locale: ogLocales[locale],
      url: routes.seasonArchive(locale, decoded),
      images: [{ url: getSeasonOgImageUrl(decoded, locale) }],
    }),
    alternates: localeAlternates(
      locale,
      Object.fromEntries(locales.map((l) => [l, routes.seasonArchive(l, decoded)])),
      await getSiteLocales(),
    ),
  }
}

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) return []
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
