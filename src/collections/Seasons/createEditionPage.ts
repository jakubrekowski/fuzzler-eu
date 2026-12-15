import type { CollectionAfterChangeHook, RequiredDataFromCollectionSlug } from 'payload'
import { APIError } from 'payload'

import type { Season } from '@/payload-types'
import { seasonName, seasonTab, seasonYear } from '@/archive/format'
import { defaultLocale } from '@/i18n/config'

/** Default address of the page that groups the edition pages. */
export const ARCHIVE_PAGE_SLUG = 'poprzednie-edycje'

/**
 * A season is only data: its public page is a page with the season set in `edition`. The one-off
 * `createPage` checkbox builds that page, and the archive page above it when there is none yet.
 * Existing pages are never changed.
 */
export const createEditionPage: CollectionAfterChangeHook<Season> = async ({ doc, data, req }) => {
  if (!(data as { createPage?: boolean } | undefined)?.createPage) return doc

  const { payload } = req
  // The Local API writes its `locale` option onto the request it is given.
  const { locale: requestLocale, fallbackLocale } = req
  const common = { collection: 'pages', depth: 0, locale: defaultLocale, req } as const

  try {
    const season = (await payload.findByID({
      collection: 'seasons',
      id: doc.id,
      depth: 0,
      joins: false,
      locale: defaultLocale,
      req,
    })) as Season

    const existing = await payload.find({ ...common, where: { edition: { equals: doc.id } }, limit: 1 })
    if (existing.docs.length > 0) return doc

    const taken = await payload.find({ ...common, where: { slug: { equals: season.slug } }, limit: 1 })
    if (taken.docs.length > 0) {
      throw new APIError(
        `Strona o adresie „${season.slug}” już istnieje. Ustaw w niej pole „Edycja” albo zmień jej slug.`,
        400,
        null,
        true,
      )
    }

    // Same group as the other editions, else the page at the default address, else a new one.
    const sibling = await payload.find({
      ...common,
      where: { and: [{ edition: { exists: true } }, { parent: { exists: true } }] },
      limit: 1,
    })
    let groupId = sibling.docs[0]?.parent as number | undefined
    if (!groupId) {
      const found = await payload.find({ ...common, where: { slug: { equals: ARCHIVE_PAGE_SLUG } }, limit: 1 })
      groupId = found.docs[0]?.id
    }
    if (!groupId) {
      const group = await payload.create({
        ...common,
        draft: false,
        data: {
          title: 'Poprzednie edycje',
          slug: ARCHIVE_PAGE_SLUG,
          generateSlug: false,
          _status: 'published',
          hero: { type: 'none' },
          appearance: { skin: 'archive' },
          layout: [
            {
              blockType: 'archiveHeader',
              label: 'Archiwum Fuzzlera',
              title: 'Poprzednie edycje',
              accent: 'Fuzzlera',
              showEditions: true,
            },
            { blockType: 'editionOutline', season: doc.id },
          ],
        } as RequiredDataFromCollectionSlug<'pages'>,
      })
      groupId = group.id
    }

    await payload.create({
      ...common,
      draft: false,
      data: {
        title: seasonTab(season, defaultLocale),
        slug: season.slug,
        generateSlug: false,
        _status: 'published',
        parent: groupId,
        edition: doc.id,
        hero: { type: 'none' },
        appearance: { skin: 'inherit' },
        layout: [
          {
            blockType: 'archiveHeader',
            label: 'Archiwum Fuzzlera',
            title: seasonName(season, defaultLocale),
            accent: seasonYear(season),
            showEditions: true,
          },
          { blockType: 'editionOutline', showCommunity: false, showVideos: false },
          { blockType: 'albumBoard', showFilters: true },
        ],
        meta: { description: season.summary },
      } as RequiredDataFromCollectionSlug<'pages'>,
    })
    payload.logger.info(`Season "${season.title}": created its edition page`)
  } finally {
    req.locale = requestLocale
    req.fallbackLocale = fallbackLocale
  }
  return doc
}
