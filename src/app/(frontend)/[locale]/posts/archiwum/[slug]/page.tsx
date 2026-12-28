import type { Metadata } from 'next/types'

import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

import PageClient from '../../page.client'
import { Clippings } from '@/archive/components/Clippings'
import { SkinFrame } from '@/archive/components/SkinFrame'
import { editionPathFor } from '@/archive/data'
import { seasonDates, seasonYear } from '@/archive/format'
import { getArchivedSeasons, getSeasonFeed } from '@/utilities/getPostsFeed'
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
  const [seasons, editionPath] = await Promise.all([
    getArchivedSeasons(locale),
    editionPathFor(season.id, locale),
  ])

  return (
    <SkinFrame skin="archive">
      <PageClient />
      <section className="ak-hero pt-below-header">
        <div className="ak-wrap">
          <nav className="ak-crumbs" aria-label={t.common.breadcrumbs}>
            <Link href={routes.home(locale)}>Fuzzler</Link>
            <span aria-hidden> / </span>
            <Link href={routes.posts(locale)}>{t.common.news}</Link>
            <span aria-hidden> / </span>
            <span>{t.seasons.archive}</span>
          </nav>
          <span className="ak-dymo">{t.seasons.archive}</span>
          <h1>
            FuzzNews <span>{season.title}</span>
          </h1>
          <div className="ak-hero-row">
            <span className="ak-stamp ak-stamp--info">
              {[seasonDates(season), t.posts.count(posts.length)].filter(Boolean).join(' · ')}
            </span>
            {editionPath && (
              <Link className="ak-btn" href={editionPath}>
                {t.editions.openFolder(seasonYear(season))}
              </Link>
            )}
          </div>
          {seasons.length > 1 && (
            <nav aria-label={t.editions.otherSeasonsPosts}>
              <ul className="ak-tabs">
                {seasons.map((s) => (
                  <li key={s.id}>
                    <Link
                      aria-current={s.id === season.id ? 'page' : undefined}
                      href={routes.seasonArchive(locale, s.slug)}
                    >
                      {s.title} <span>{s.count}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </section>

      <div className="ak-wrap">
        {posts.length > 0 ? (
          <Clippings locale={locale} posts={posts} />
        ) : (
          <p className="ak-board-empty">{t.seasons.empty}</p>
        )}
        <div className="ak-back">
          <Link className="ak-btn ak-btn--ghost" href={routes.posts(locale)}>
            {t.seasons.backToCurrent}
          </Link>
        </div>
      </div>
    </SkinFrame>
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
