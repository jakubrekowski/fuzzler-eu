import type { Metadata } from 'next'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload, type RequiredDataFromCollectionSlug } from 'payload'
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import React, { cache } from 'react'
import { homeStatic } from '@/endpoints/seed/home-static'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { RenderHero } from '@/heros/RenderHero'
import { generateMeta } from '@/utilities/generateMeta'
import PageClient from './page.client'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { isLocale, type Locale } from '@/i18n/config'
import { findBySlug, getDocAlternates, HOME_SLUG } from '@/i18n/cms'
import { SetLocaleAlternates } from '@/i18n/client'
import { routes } from '@/i18n/paths'
import { setRequestLocale } from '@/i18n/server'
import { getDictionary } from '@/i18n/dictionaries'
import { JsonLd } from '@/components/JsonLd'
import { getJsonLdContext } from '@/utilities/jsonLd/context'
import { pageGraph } from '@/utilities/jsonLd/graph'

// The production image is built without database access, so pages prerendered at build time
// (e.g. the home page with its placeholder content) must not stay cached forever. On-demand
// revalidation from Payload hooks still refreshes them immediately after edits.
export const revalidate = 600

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) return []
  try {
    const payload = await getPayload({ config: configPromise })
    const pages = await payload.find({
      collection: 'pages',
      draft: false,
      limit: 1000,
      locale: params.locale,
      overrideAccess: false,
      pagination: false,
      select: {
        slug: true,
      },
    })

    // Untranslated pages fall back to their Polish slug, which is also the URL they're served at.
    return pages.docs
      .filter((doc) => doc.slug && doc.slug !== HOME_SLUG)
      .map(({ slug }) => ({ slug }))
  } catch (error) {
    return []
  }
}

type Args = {
  params: Promise<{
    locale: string
    slug?: string
  }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { locale: localeParam, slug = HOME_SLUG } = await paramsPromise
  const locale = setRequestLocale(localeParam)
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const url = routes.page(locale, decodedSlug)
  const result = await queryPageBySlug({ locale, slug: decodedSlug })

  if (result.redirectTo) redirect(result.redirectTo)

  let page: RequiredDataFromCollectionSlug<'pages'> | null = result.doc

  // Remove this code once your website is seeded
  if (!page && decodedSlug === HOME_SLUG) {
    page = homeStatic
  }

  if (!page) {
    return <PayloadRedirects url={url} legacyUrl={`/${decodedSlug}`} />
  }

  const { hero, layout } = page
  const hasHero = Boolean(hero?.type && hero.type !== 'none')
  const alternates = result.doc ? await getDocAlternates('pages', result.doc.id, draft) : null
  const isHome = decodedSlug === HOME_SLUG
  const jsonLd = pageGraph(await getJsonLdContext(locale), page, {
    path: alternates?.[locale] ?? (isHome ? routes.home(locale) : url),
    isHome,
    labels: { home: getDictionary(locale).common.home },
  })

  return (
    <article>
      <PageClient />
      <JsonLd graph={jsonLd} />
      {alternates && <SetLocaleAlternates alternates={alternates} />}
      {/* Allows redirects for valid pages too */}
      <PayloadRedirects disableNotFound url={url} />

      {draft && <LivePreviewListener />}

      <RenderHero {...hero} />
      <div className={hasHero ? undefined : 'pt-below-header'}>
        <RenderBlocks blocks={layout} />
      </div>
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { locale: localeParam, slug = HOME_SLUG } = await paramsPromise
  const locale = setRequestLocale(localeParam)
  const { isEnabled: draft } = await draftMode()
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const { doc } = await queryPageBySlug({ locale, slug: decodedSlug })
  const alternates = doc ? await getDocAlternates('pages', doc.id, draft) : undefined

  return generateMeta({ doc, collection: 'pages', locale, alternates })
}

const queryPageBySlug = cache(async ({ locale, slug }: { locale: Locale; slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  try {
    return await findBySlug('pages', { locale, slug, draft })
  } catch (error) {
    return { doc: null }
  }
})
