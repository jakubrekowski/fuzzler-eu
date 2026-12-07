/**
 * Refreshes `data.json` from the public Payload REST API of https://fuzzler.social.
 *
 *   bun run seed:snapshot
 *
 * Only published content is public, so drafts, users and form submissions are not included.
 * Media files are not stored here: the seed downloads them from the same site.
 */
import { writeFileSync } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const SOURCE = process.env.SNAPSHOT_SOURCE || 'https://fuzzler.social'
const collections = ['categories', 'media', 'posts', 'pages', 'forms', 'redirects'] as const
const globals = ['header', 'footer', 'site-settings'] as const

const get = async (route: string) => {
  const res = await fetch(`${SOURCE}/api/${route}`)
  if (!res.ok) throw new Error(`GET ${route}: ${res.status}`)
  return res.json()
}

const snapshot: Record<string, unknown> = { source: SOURCE, takenAt: new Date().toISOString() }
for (const slug of collections) {
  const { docs } = await get(`${slug}?limit=1000&depth=0&sort=id`)
  snapshot[slug] = docs
  console.log(`${slug}: ${docs.length}`)
}
for (const slug of globals) {
  snapshot[slug] = await get(`globals/${slug}?depth=0`)
}

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), 'data.json')
writeFileSync(out, JSON.stringify(snapshot, null, 2) + '\n')
console.log(`Saved ${out}`)
