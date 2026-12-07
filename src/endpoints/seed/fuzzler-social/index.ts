import type { PostgresAdapter } from '@payloadcms/db-postgres'
import type { CollectionSlug, File, GlobalSlug, Payload, PayloadRequest } from 'payload'

import { defaultLocale } from '@/i18n/config'

import snapshot from './data.json'
import { seedShowcase } from './showcase'

/**
 * Seeds the database with the published content of https://fuzzler.social (see `data.json`,
 * refreshed with `bun run seed:snapshot`). Content goes into the default locale (Polish).
 *
 * Documents keep their production IDs, so every relationship (links, uploads, related posts,
 * rich text) stays valid without remapping. Pages and posts are created as drafts first and then
 * published, so references between them resolve regardless of order. Media files are downloaded
 * from the source site.
 */

type Doc = Record<string, unknown> & { id: number }

const data = snapshot as unknown as {
  source: string
  takenAt: string
  categories: Doc[]
  media: Doc[]
  posts: Doc[]
  pages: Doc[]
  forms: Doc[]
  redirects: Doc[]
  header: Record<string, unknown>
  footer: Record<string, unknown>
  'site-settings': Record<string, unknown>
}

/** Collections cleared before seeding, children before parents. */
const clearCollections: CollectionSlug[] = [
  'search',
  'form-submissions',
  'redirects',
  'pages',
  'posts',
  'forms',
  'categories',
  'media',
]
/** Tables seeded with explicit IDs (their serial sequences need a bump). */
const seededTables = ['categories', 'media', 'forms', 'posts', 'pages', 'redirects']
const globals: GlobalSlug[] = ['header', 'footer', 'site-settings']

const systemFields = ['createdAt', 'updatedAt', 'globalType', 'populatedAuthors']
// Upload metadata is regenerated from the file; media folders aren't public, so they're skipped.
const uploadFields = ['url', 'thumbnailURL', 'sizes', 'filename', 'mimeType', 'filesize', 'width', 'height', 'folder']

const omit = (doc: Record<string, unknown>, keys: string[]) =>
  Object.fromEntries(Object.entries(doc).filter(([key]) => !keys.includes(key)))

const fetchFile = async (doc: Doc): Promise<File> => {
  const url = new URL(String(doc.url), data.source).toString()
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Failed to download ${url}: ${res.status}`)
  const buffer = Buffer.from(await res.arrayBuffer())
  return {
    name: String(doc.filename),
    data: buffer,
    mimetype: String(doc.mimeType || res.headers.get('content-type') || 'application/octet-stream'),
    size: buffer.byteLength,
  }
}

export const seedFuzzlerSocial = async ({
  payload,
  req,
}: {
  payload: Payload
  req: PayloadRequest
}): Promise<void> => {
  payload.logger.info(`Seeding from ${data.source} (snapshot ${data.takenAt})...`)
  const common = {
    req,
    locale: defaultLocale,
    depth: 0,
    overrideAccess: true,
    context: { disableRevalidate: true },
  } as const

  // Globals are overwritten as a whole at the end; references from them to deleted documents
  // are dropped with the collections' rows.
  payload.logger.info('— Clearing collections...')
  // Sequential: clearing related tables in parallel deadlocks on their foreign keys.
  for (const collection of clearCollections) {
    await payload.db.deleteMany({ collection, req, where: {} })
    if (payload.collections[collection].config.versions) {
      await payload.db.deleteVersions({ collection, req, where: {} })
    }
  }

  // Keep production IDs on create.
  const allowIDOnCreate = payload.db.allowIDOnCreate
  payload.db.allowIDOnCreate = true

  try {
    payload.logger.info('— Seeding authors...')
    // Users aren't public: recreate post authors from their public names, with new IDs.
    const authorIds = new Map<number, number | string>()
    for (const post of data.posts) {
      for (const author of (post.populatedAuthors as { id: number; name?: string }[]) ?? []) {
        if (authorIds.has(author.id)) continue
        const email = `author-${author.id}@fuzzler.social.local`
        const existing = await payload.find({
          ...common,
          collection: 'users',
          where: { email: { equals: email } },
          limit: 1,
        })
        const user =
          existing.docs[0] ??
          (await payload.create({
            ...common,
            collection: 'users',
            data: { email, name: author.name ?? `Author ${author.id}`, password: crypto.randomUUID() },
          }))
        authorIds.set(author.id, user.id)
      }
    }

    payload.logger.info(`— Seeding ${data.categories.length} categories...`)
    for (const category of data.categories) {
      await payload.create({ ...common, collection: 'categories', data: omit(category, systemFields) as never })
    }

    payload.logger.info(`— Seeding ${data.media.length} media files...`)
    for (const media of data.media) {
      await payload.create({
        ...common,
        collection: 'media',
        data: omit(media, [...systemFields, ...uploadFields]) as never,
        file: await fetchFile(media),
      })
    }

    for (const form of data.forms) {
      await payload.create({ ...common, collection: 'forms', data: omit(form, systemFields) as never })
    }

    // Placeholders first, so that links between pages and posts resolve in any order.
    payload.logger.info(`— Seeding ${data.posts.length} posts and ${data.pages.length} pages...`)
    for (const collection of ['posts', 'pages'] as const) {
      for (const doc of data[collection]) {
        await payload.create({
          ...common,
          collection,
          draft: true,
          data: { id: doc.id, title: doc.title, slug: doc.slug, _status: 'draft' } as never,
        })
      }
    }
    // Publishing runs outside the shared request: the search plugin syncs each document once
    // per request, and it already saw the draft placeholders.
    const { req: _req, ...publish } = common
    for (const post of data.posts) {
      const authors = ((post.authors as number[]) ?? []).map((id) => authorIds.get(id)).filter(Boolean)
      await payload.update({
        ...publish,
        collection: 'posts',
        id: post.id,
        data: { ...omit(post, [...systemFields, 'id']), authors } as never,
      })
    }
    for (const page of data.pages) {
      await payload.update({
        ...publish,
        collection: 'pages',
        id: page.id,
        data: omit(page, [...systemFields, 'id']) as never,
      })
    }

    for (const redirect of data.redirects) {
      await payload.create({ ...common, collection: 'redirects', data: omit(redirect, systemFields) as never })
    }
  } finally {
    payload.db.allowIDOnCreate = allowIDOnCreate
  }

  // Explicit IDs don't advance the serial sequences: move them past the seeded rows.
  const db = payload.db as unknown as PostgresAdapter
  for (const table of seededTables) {
    await db.execute({
      drizzle: db.drizzle,
      raw: `SELECT setval(pg_get_serial_sequence('"${table}"', 'id'), GREATEST((SELECT COALESCE(MAX(id), 0) FROM "${table}"), 1))`,
    })
  }

  payload.logger.info('— Seeding globals...')
  for (const slug of globals) {
    await payload.updateGlobal({
      ...common,
      slug,
      data: omit(data[slug], [...systemFields, 'id']) as never,
    })
  }

  // Demo pages for the blocks the production pages don't use.
  await seedShowcase({ payload, req })

  payload.logger.info('Seeded database from fuzzler.social.')
}
