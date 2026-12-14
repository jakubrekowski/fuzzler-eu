import React from 'react'
import type { RequiredDataFromCollectionSlug } from 'payload'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { RenderHero } from '@/heros/RenderHero'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { JsonLd } from '@/components/JsonLd'
import { SetLocaleAlternates } from '@/i18n/client'
import { getDictionary } from '@/i18n/dictionaries'
import { routes } from '@/i18n/paths'
import type { Locale } from '@/i18n/config'
import { getJsonLdContext } from '@/utilities/jsonLd/context'
import { pageGraph, type Crumb } from '@/utilities/jsonLd/graph'
import { chainOf, getPageTree, nodeTitle, pagePathOf, skinOf } from '@/archive/pageTree'
import { setPageContext } from '@/archive/pageContext'
import { SkinFrame } from '@/archive/components/SkinFrame'
import PageClient from './[slug]/page.client'

type Props = {
  page: RequiredDataFromCollectionSlug<'pages'> & { id?: number }
  locale: Locale
  /** Public URL the page is served at. */
  url: string
  isHome: boolean
  draft: boolean
  alternates: Record<Locale, string> | null
}

/** Body of every CMS page, flat (`/[slug]`) or nested (`/[...rest]`). */
export async function PageView({ page, locale, url, isHome, draft, alternates }: Props) {
  const tree = page.id ? await getPageTree(draft) : null
  const skin = tree && page.id ? skinOf(tree, page.id) : 'default'
  setPageContext({ id: page.id, locale, draft, skin })

  const chain = tree && page.id ? chainOf(tree, page.id) : []
  const crumbs: Crumb[] | undefined =
    tree && chain.length > 1
      ? chain.map((n) => ({ name: nodeTitle(n, locale), path: pagePathOf(tree, n.id, locale) ?? url }))
      : undefined

  const { hero, layout } = page
  const hasHero = Boolean(hero?.type && hero.type !== 'none')
  const jsonLd = pageGraph(await getJsonLdContext(locale), page, {
    path: alternates?.[locale] ?? (isHome ? routes.home(locale) : url),
    isHome,
    labels: { home: getDictionary(locale).common.home },
    crumbs,
  })

  return (
    <SkinFrame skin={skin}>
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
    </SkinFrame>
  )
}
