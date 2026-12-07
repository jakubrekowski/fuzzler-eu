/**
 * CLI seed: `bun run seed` (uses DATABASE_URL, i.e. `.env.local` locally).
 * Replaces pages, posts, media, categories, forms and globals with the fuzzler.social snapshot.
 */
import { createLocalReq, getPayload } from 'payload'

import config from '@payload-config'

import { seed } from '.'

const payload = await getPayload({ config })
const { docs } = await payload.find({ collection: 'users', limit: 1, depth: 0 })
const req = await createLocalReq({ user: docs[0] ? { ...docs[0], collection: 'users' } : undefined }, payload)
await seed({ payload, req })
process.exit(0)
