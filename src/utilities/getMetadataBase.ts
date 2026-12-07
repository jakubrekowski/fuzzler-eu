import { getServerSideURL } from './getURL'

/**
 * Resolves `metadataBase` from env (NEXT_PUBLIC_SERVER_URL / Vercel URLs).
 *
 * Do NOT read `headers()` here: this runs in the root layout's `generateMetadata`,
 * and any request-time API there opts every frontend route out of static rendering
 * (each visit would hit Postgres instead of the cached HTML).
 */
export async function getMetadataBase(): Promise<URL> {
  return new URL(getServerSideURL())
}
