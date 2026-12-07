import { NextResponse, type NextRequest } from 'next/server'

import { defaultLocale, isLocale, LOCALE_COOKIE, type Locale } from '@/i18n/config'
import { localizedSegments } from '@/i18n/paths'

/**
 * Locale routing for the public site:
 * - `/`                → language from the cookie, else Accept-Language, else Polish (307)
 * - `/<path>` (legacy) → `/pl/<path>` (308) — every URL before localization was Polish
 * - `/<locale>/...`    → served; localized segments are rewritten to their folder
 *                        (`/en/posts/archive/x` → `/en/posts/archiwum/x`)
 */

const preferredLocale = (request: NextRequest): Locale => {
  const cookie = request.cookies.get(LOCALE_COOKIE)?.value
  if (isLocale(cookie)) return cookie

  const header = request.headers.get('accept-language') ?? ''
  const ranked = header
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.trim().split(';')
      const q = params.find((p) => p.trim().startsWith('q='))
      return { lang: tag.toLowerCase().split('-')[0], q: q ? Number(q.trim().slice(2)) : 1 }
    })
    .filter((entry) => entry.lang && !Number.isNaN(entry.q))
    .sort((a, b) => b.q - a.q)

  return ranked.map((entry) => entry.lang).find(isLocale) ?? defaultLocale
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const [, first, ...rest] = pathname.split('/')

  if (!isLocale(first)) {
    const url = request.nextUrl.clone()
    if (pathname === '/') {
      url.pathname = `/${preferredLocale(request)}`
      const response = NextResponse.redirect(url, 307)
      // Depends on the visitor: must never be stored by a shared (CDN) cache.
      response.headers.set('Cache-Control', 'private, no-store')
      response.headers.set('Vary', 'Accept-Language, Cookie')
      return response
    }
    url.pathname = `/${defaultLocale}${pathname}`
    return NextResponse.redirect(url, 308)
  }

  // Rewrite translated segments to the folder that implements them.
  const segments = localizedSegments[first]
  let rewritten = false
  const parts = rest.map((part) => {
    const folder = segments[part]
    if (folder && folder !== part) {
      rewritten = true
      return folder
    }
    return part
  })

  // No Set-Cookie here: localized pages are cached as static HTML (Next + Cloudflare). The
  // language cookie is written client-side by `LocaleProvider`.
  return rewritten
    ? NextResponse.rewrite(new URL(`/${[first, ...parts].join('/')}${request.nextUrl.search}`, request.url))
    : NextResponse.next()
}

export const config = {
  matcher: [
    // Everything except Payload (admin + API), Next internals, preview/seed routes (/next/*)
    // and files (anything with a dot: favicon, sitemaps, robots.txt, media).
    '/((?!(?:admin|api|next|_next)(?:/|$))(?!.*\\.).*)',
  ],
}
