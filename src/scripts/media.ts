/**
 * Media file maintenance. Bundled to `dist/media.cjs` (`bun run build:media`) and shipped in the
 * production image next to `server.js`; locally run it with `bun run media <command>`.
 *
 *   sync-gcs   Copy upload files that are missing from STORAGE_DIR out of the Google Cloud
 *              Storage bucket the site used before (GCS_BUCKET, GCS_PROJECT_ID, GCS_CREDENTIALS).
 *              Idempotent, and a no-op without GCS_BUCKET. Runs before the server starts (see
 *              Dockerfile), so the first deploy on the volume fills it. Remove the GCS_* variables
 *              once the files are in place.
 *   webp       Re-process media that predate the WebP settings in collections/Media.ts (JPEG/PNG
 *              originals or sizes, originals over 2560px). Every size is regenerated from the
 *              original. Pass --dry-run to only list them. Cached pages still point at the old files:
 *              restart the server (production) or the dev server afterwards.
 */
import fs from 'fs'
import path from 'path'
import { getPayload, type Payload } from 'payload'

import config from '../payload.config'
import type { Media } from '../payload-types'
import { uploadDir } from '../utilities/storageDir'

const collections = ['media', 'stickers'] as const

type UploadDoc = {
  id: number | string
  filename?: string | null
  prefix?: string | null
  sizes?: Record<string, { filename?: string | null } | null> | null
}

const filesOf = (doc: UploadDoc) =>
  [doc.filename, ...Object.values(doc.sizes ?? {}).map((size) => size?.filename)].filter(
    (name): name is string => Boolean(name),
  )

const runPool = async <T>(items: T[], concurrency: number, worker: (item: T) => Promise<void>) => {
  let next = 0
  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, async () => {
      while (next < items.length) await worker(items[next++])
    }),
  )
}

const syncFromGCS = async (payload: Payload) => {
  const { Storage } = await import('@google-cloud/storage')
  const credentials = process.env.GCS_CREDENTIALS ? JSON.parse(process.env.GCS_CREDENTIALS) : undefined
  const bucket = new Storage({
    projectId: process.env.GCS_PROJECT_ID,
    ...(credentials ? { credentials } : {}),
    ...(!credentials && process.env.GCS_KEYFILENAME ? { keyFilename: process.env.GCS_KEYFILENAME } : {}),
  }).bucket(process.env.GCS_BUCKET!)

  let copied = 0
  let failed = 0
  for (const collection of collections) {
    const dir = uploadDir(collection)
    fs.mkdirSync(dir, { recursive: true })
    const { docs } = await payload.find({ collection, depth: 0, pagination: false, overrideAccess: true })
    const missing = (docs as UploadDoc[]).flatMap((doc) =>
      filesOf(doc)
        .filter((name) => !fs.existsSync(path.join(dir, name)))
        .map((name) => ({ name, key: path.posix.join(doc.prefix || '', name) })),
    )
    payload.logger.info(`[sync-gcs] ${collection}: ${missing.length} file(s) to copy`)

    await runPool(missing, 8, async ({ name, key }) => {
      const destination = path.join(dir, name)
      try {
        // Download next to the target and rename, so a crash never leaves a partial file.
        await bucket.file(key).download({ destination: `${destination}.part` })
        fs.renameSync(`${destination}.part`, destination)
        copied++
      } catch (error) {
        failed++
        fs.rmSync(`${destination}.part`, { force: true })
        payload.logger.error(`[sync-gcs] ${collection}/${key}: ${(error as Error).message}`)
      }
    })
  }
  payload.logger.info(`[sync-gcs] copied ${copied}, failed ${failed}`)
}

const processable = (doc: Media) =>
  Boolean(doc.mimeType?.startsWith('image/')) && doc.mimeType !== 'image/svg+xml'

const needsWebp = (doc: Media) => {
  if (!processable(doc) || !doc.filename) return false
  if (doc.mimeType !== 'image/webp' || (doc.width ?? 0) > 2560) return true
  return Object.entries(doc.sizes ?? {}).some(
    ([name, size]) => name !== 'og' && size?.filename && !size.filename.endsWith('.webp'),
  )
}

const convertToWebp = async (payload: Payload, dryRun: boolean) => {
  const { docs } = await payload.find({
    collection: 'media',
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  const pending = docs.filter(needsWebp)
  payload.logger.info(`[webp] ${pending.length} of ${docs.length} media to re-process`)

  let failed = 0
  for (const doc of pending) {
    const source = path.join(uploadDir('media'), doc.filename!)
    if (dryRun) {
      payload.logger.info(`[webp] would convert ${doc.id}: ${doc.filename}`)
      continue
    }
    try {
      // Read the whole file first: the update deletes the old files before writing the new ones.
      const data = fs.readFileSync(source)
      const updated = await payload.update({
        collection: 'media',
        id: doc.id,
        data: {},
        file: { name: doc.filename!, data, mimetype: doc.mimeType!, size: data.byteLength },
        overwriteExistingFiles: true,
        overrideAccess: true,
        depth: 0,
        // Outside Next there's no cache to revalidate; restart the server afterwards.
        context: { disableRevalidate: true },
      })
      payload.logger.info(
        `[webp] ${doc.id}: ${doc.filename} (${data.byteLength} B) → ${updated.filename} (${updated.filesize} B)`,
      )
    } catch (error) {
      failed++
      payload.logger.error(`[webp] ${doc.id} ${doc.filename}: ${(error as Error).message}`)
    }
  }
  if (failed) throw new Error(`[webp] ${failed} file(s) failed`)
}

const args = process.argv.slice(2)
const command = args.find((arg) => arg === 'sync-gcs' || arg === 'webp')

const run = async () => {

  if (command === 'sync-gcs' && !process.env.GCS_BUCKET) {
    console.log('[sync-gcs] GCS_BUCKET is not set, nothing to copy')
    return
  }
  if (!command) {
    throw new Error('Usage: media <sync-gcs | webp [--dry-run]>')
  }

  const payload = await getPayload({ config })
  if (command === 'sync-gcs') await syncFromGCS(payload)
  else await convertToWebp(payload, args.includes('--dry-run'))
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    // A failed copy must not keep the site down: the server starts anyway and the next start
    // retries the missing files.
    process.exit(command === 'sync-gcs' ? 0 : 1)
  })
