import React from 'react'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type { Page, Season } from '@/payload-types'
import { defaultLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { ArchiveDefs } from '@/archive/components/ArchiveDefs'
import { seasonTab } from '@/archive/format'
import { getPageContext } from '@/archive/pageContext'
import { editionGroupOf, getPageTree, pagePathOf } from '@/archive/pageTree'

/** Top of an archive page: label, big inked title, post-it and tabs to the edition pages. */
export const ArchiveHero: React.FC<Page['hero']> = async ({ archive }) => {
  const { id, locale, draft, skin } = getPageContext() ?? {
    id: undefined,
    locale: defaultLocale,
    draft: false,
    skin: 'default' as const,
  }
  const t = getDictionary(locale).editions
  const tree = await getPageTree(draft)
  const { group, editions } = id ? editionGroupOf(tree, id) : { group: null, editions: [] }
  const onEdition = Boolean(id && tree.get(id)?.edition)
  const groupPath = onEdition && group ? pagePathOf(tree, group.id, locale) : null

  let tabs: { id: number; href: string; label: string; start: string }[] = []
  if (archive?.showEditions !== false && editions.length) {
    const payload = await getPayload({ config: configPromise })
    const { docs } = await payload.find({
      collection: 'seasons',
      where: { id: { in: editions.map((e) => e.edition!) } },
      depth: 0,
      locale,
      limit: 50,
      joins: false,
      select: { title: true, number: true, startDate: true, endDate: true },
    })
    tabs = editions
      .map((page) => {
        const season = docs.find((s) => s.id === page.edition) as Season | undefined
        const href = pagePathOf(tree, page.id, locale)
        return season && href
          ? { id: page.id, href, label: seasonTab(season, locale), start: season.startDate ?? '' }
          : null
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .sort((a, b) => b.start.localeCompare(a.start))
  }

  const label = archive?.label || 'Archiwum Fuzzlera'
  return (
    <section className="ak-hero pt-below-header">
      {skin !== 'archive' && <ArchiveDefs />}
      <div className="ak-wrap">
        {groupPath ? (
          <a className="ak-dymo" href={groupPath}>
            {label}
          </a>
        ) : (
          <span className="ak-dymo">{label}</span>
        )}
        <h1>
          {archive?.title}
          {archive?.accent && (
            <>
              {' '}
              <span>{archive?.accent}</span>
            </>
          )}
        </h1>
        {archive?.note && (
          <div className="ak-postit">
            <span className="ak-tape" />
            {archive?.note}
          </div>
        )}
        {tabs.length > 0 && (
          <nav aria-label={t.editions}>
            <ul className="ak-tabs">
              {tabs.map((tab) => (
                <li key={tab.id}>
                  <a aria-current={tab.id === id ? 'page' : undefined} href={tab.href}>
                    {tab.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </section>
  )
}
