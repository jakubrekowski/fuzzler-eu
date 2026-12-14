import path from 'path'

/**
 * Root directory for uploaded files (`<STORAGE_DIR>/media`, `<STORAGE_DIR>/stickers`).
 *
 * In the production image `STORAGE_DIR=/.data` (see Dockerfile), where the Railway volume is
 * mounted, so uploads survive deploys. Locally it defaults to `.data/` in the project.
 */
export const storageDir = process.env.STORAGE_DIR || path.resolve(process.cwd(), '.data')

export const uploadDir = (collection: 'media' | 'stickers' | 'photos') => path.join(storageDir, collection)

/**
 * Cache headers for files served by `/api/<collection>/file/<filename>`. Pages link uploads with
 * an `?<updatedAt>` cache-buster (see getMediaUrl), so a replaced file gets a new URL; the week
 * of max-age only matters for links without it (e.g. the admin panel).
 */
export const uploadCacheHeaders = ({ headers }: { headers: Headers }) => {
  headers.set('Cache-Control', 'public, max-age=604800, stale-while-revalidate=2592000')
  return headers
}
