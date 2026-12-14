import type { Category, Footer, Media, Page, Post, SiteSetting } from '@/payload-types'

import { localeTags, type Locale } from '@/i18n/config'
import { routes } from '@/i18n/paths'

/**
 * Pure schema.org builders. Every node gets a stable `@id` so the separate JSON-LD scripts on a
 * page (site-wide graph from the layout, document graph from the route) link into one graph:
 *   <site>/#organization, <site>/#website, <page url>#webpage, #breadcrumb, #article, #event
 */

export type JsonLdNode = Record<string, unknown> & { '@type': string | string[] }

type SiteJsonLd = NonNullable<SiteSetting['jsonLd']>
type EventData = NonNullable<SiteJsonLd['event']> | NonNullable<NonNullable<Page['jsonLd']>['event']>
type Address = {
  streetAddress?: string | null
  postalCode?: string | null
  addressLocality?: string | null
  addressRegion?: string | null
  addressCountry?: string | null
}

export type JsonLdContext = {
  /** Absolute site origin without trailing slash. */
  siteUrl: string
  locale: Locale
  settings: SiteJsonLd | null | undefined
  /** Fallback organization logo (Site settings → Open Graph → logo). */
  fallbackLogo?: Media | number | null
  footer?: Footer | null
  siteDescription?: string
}

export const ids = {
  organization: (siteUrl: string) => `${siteUrl}/#organization`,
  website: (siteUrl: string) => `${siteUrl}/#website`,
  webpage: (url: string) => `${url}#webpage`,
  breadcrumb: (url: string) => `${url}#breadcrumb`,
  article: (url: string) => `${url}#article`,
  event: (url: string) => `${url}#event`,
}

const clean = <T extends Record<string, unknown>>(obj: T): T => {
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(obj)) {
    if (value === undefined || value === null || value === '') continue
    if (Array.isArray(value) && value.length === 0) continue
    if (
      typeof value === 'object' &&
      !Array.isArray(value) &&
      Object.keys(value as object).every((k) => k === '@type')
    ) {
      continue
    }
    out[key] = value
  }
  return out as T
}

export const absoluteUrl = (siteUrl: string, path: string) =>
  /^https?:\/\//.test(path) ? path : `${siteUrl}${path.startsWith('/') ? '' : '/'}${path}`

export const mediaUrl = (siteUrl: string, media?: Media | number | null): string | undefined => {
  if (!media || typeof media !== 'object' || !media.url) return undefined
  return absoluteUrl(siteUrl, media.url)
}

const imageObject = (siteUrl: string, media?: Media | number | null) => {
  const url = mediaUrl(siteUrl, media)
  if (!url || !media || typeof media !== 'object') return undefined
  return clean({
    '@type': 'ImageObject',
    url,
    contentUrl: url,
    width: media.width ?? undefined,
    height: media.height ?? undefined,
    caption: media.alt ?? undefined,
  })
}

const postalAddress = (address?: Address | null) =>
  address
    ? clean({
        '@type': 'PostalAddress',
        streetAddress: address.streetAddress,
        postalCode: address.postalCode,
        addressLocality: address.addressLocality,
        addressRegion: address.addressRegion,
        addressCountry: address.addressCountry,
      })
    : undefined

const hasAddress = (address?: Address | null) =>
  Boolean(address?.streetAddress || address?.addressLocality || address?.postalCode)

const footerSocialUrls = (footer?: Footer | null): string[] =>
  (footer?.socialLinks ?? [])
    .map((item) => (item.link?.type !== 'reference' ? item.link?.url : null))
    .filter((url): url is string => typeof url === 'string' && /^https?:\/\//.test(url))

/* ------------------------------------------------------------------------------------------ */
/* Site-wide                                                                                    */
/* ------------------------------------------------------------------------------------------ */

export const organizationNode = (ctx: JsonLdContext): JsonLdNode => {
  const org = ctx.settings?.organization
  const logo = imageObject(ctx.siteUrl, org?.logo ?? ctx.fallbackLogo)
  const sameAs = [
    ...(org?.sameAs ?? []).map((item) => item.url).filter(Boolean),
    ...(org?.useFooterSocials === false ? [] : footerSocialUrls(ctx.footer)),
  ]

  return clean({
    '@type': org?.type || 'Organization',
    '@id': ids.organization(ctx.siteUrl),
    name: org?.name || 'Fuzzler',
    legalName: org?.legalName,
    url: `${ctx.siteUrl}/`,
    description: org?.description || ctx.siteDescription,
    logo,
    image: logo?.url,
    email: org?.email,
    telephone: org?.telephone,
    foundingDate: org?.foundingDate,
    address: hasAddress(org?.address) ? postalAddress(org?.address) : undefined,
    sameAs: [...new Set(sameAs)],
  })
}

export const websiteNode = (ctx: JsonLdContext): JsonLdNode => {
  const site = ctx.settings?.website
  const searchUrl = `${ctx.siteUrl}${routes.search(ctx.locale)}?q={search_term_string}`

  return clean({
    '@type': 'WebSite',
    '@id': ids.website(ctx.siteUrl),
    url: `${ctx.siteUrl}/`,
    name: site?.name || ctx.settings?.organization?.name || 'Fuzzler',
    alternateName: site?.alternateName,
    description: ctx.siteDescription,
    inLanguage: localeTags[ctx.locale],
    publisher: { '@id': ids.organization(ctx.siteUrl) },
    potentialAction:
      site?.searchAction === false
        ? undefined
        : {
            '@type': 'SearchAction',
            target: { '@type': 'EntryPoint', urlTemplate: searchUrl },
            'query-input': 'required name=search_term_string',
          },
  })
}

export const siteGraph = (ctx: JsonLdContext): JsonLdNode[] => [
  organizationNode(ctx),
  websiteNode(ctx),
]

/* ------------------------------------------------------------------------------------------ */
/* Event                                                                                        */
/* ------------------------------------------------------------------------------------------ */

export const eventNode = (
  ctx: JsonLdContext,
  event: EventData,
  fallback: { url: string; name?: string | null; description?: string | null; image?: Media | number | null },
): JsonLdNode | null => {
  const name = event.name || fallback.name
  if (!name || !event.startDate) return null

  const mode = event.attendanceMode || 'Offline'
  const loc = event.location
  const place =
    mode !== 'Online' && (loc?.name || hasAddress(loc))
      ? clean({
          '@type': 'Place',
          name: loc?.name,
          address: hasAddress(loc) ? postalAddress(loc) : undefined,
        })
      : undefined
  const virtual =
    mode !== 'Offline' && loc?.url ? { '@type': 'VirtualLocation', url: loc.url } : undefined
  const location = [place, virtual].filter(Boolean)
  const image =
    mediaUrl(ctx.siteUrl, event.image) ??
    mediaUrl(ctx.siteUrl, fallback.image) ??
    mediaUrl(ctx.siteUrl, ctx.settings?.organization?.logo ?? ctx.fallbackLogo)

  return clean({
    '@type': event.type || 'Event',
    '@id': ids.event(fallback.url),
    name,
    description: event.description || fallback.description,
    url: fallback.url,
    startDate: event.startDate,
    endDate: event.endDate,
    eventStatus: `https://schema.org/${event.eventStatus || 'EventScheduled'}`,
    eventAttendanceMode: `https://schema.org/${mode}EventAttendanceMode`,
    location: location.length === 1 ? location[0] : location,
    image: image ? [image] : undefined,
    inLanguage: localeTags[ctx.locale],
    organizer: { '@id': ids.organization(ctx.siteUrl) },
    offers: (event.offers ?? []).map((offer) =>
      clean({
        '@type': 'Offer',
        name: offer.name,
        price: typeof offer.price === 'number' ? offer.price.toFixed(2) : undefined,
        priceCurrency: offer.priceCurrency || (typeof offer.price === 'number' ? 'PLN' : undefined),
        availability: `https://schema.org/${offer.availability || 'InStock'}`,
        validFrom: offer.validFrom,
        url: offer.url ? absoluteUrl(ctx.siteUrl, offer.url) : fallback.url,
      }),
    ),
  })
}

/* ------------------------------------------------------------------------------------------ */
/* Documents                                                                                    */
/* ------------------------------------------------------------------------------------------ */

export type Crumb = { name: string; path: string }

export const breadcrumbNode = (ctx: JsonLdContext, url: string, crumbs: Crumb[]): JsonLdNode =>
  ({
    '@type': 'BreadcrumbList',
    '@id': ids.breadcrumb(url),
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(ctx.siteUrl, crumb.path),
    })),
  }) as JsonLdNode

type WebPageArgs = {
  type?: string | null
  url: string
  name: string
  description?: string | null
  image?: Media | number | null
  datePublished?: string | null
  dateModified?: string | null
  breadcrumb?: boolean
  isHome?: boolean
  mainEntity?: string
}

export const webPageNode = (ctx: JsonLdContext, args: WebPageArgs): JsonLdNode => {
  const image = mediaUrl(ctx.siteUrl, args.image)
  return clean({
    '@type': args.type || 'WebPage',
    '@id': ids.webpage(args.url),
    url: args.url,
    name: args.name,
    description: args.description,
    inLanguage: localeTags[ctx.locale],
    isPartOf: { '@id': ids.website(ctx.siteUrl) },
    about: args.isHome ? { '@id': ids.organization(ctx.siteUrl) } : undefined,
    primaryImageOfPage: image ? { '@type': 'ImageObject', url: image } : undefined,
    datePublished: args.datePublished,
    dateModified: args.dateModified,
    breadcrumb: args.breadcrumb ? { '@id': ids.breadcrumb(args.url) } : undefined,
    mainEntity: args.mainEntity ? { '@id': args.mainEntity } : undefined,
  })
}

/** Should the site-wide event be attached to this page? */
const siteEventApplies = (settings: SiteJsonLd | null | undefined, page: Partial<Page>, isHome: boolean) => {
  const event = settings?.event
  if (!event?.enabled) return false
  switch (event.attachTo) {
    case 'allPages':
      return true
    case 'selected':
      return (event.pages ?? []).some(
        (ref) => (typeof ref === 'object' ? ref?.id : ref) === page.id,
      )
    case 'home':
    default:
      return isHome
  }
}

export const pageGraph = (
  ctx: JsonLdContext,
  page: Partial<Page>,
  {
    path,
    isHome,
    labels,
    crumbs,
  }: {
    path: string
    isHome: boolean
    labels: { home: string }
    /** Parent pages and the page itself (nested pages); defaults to just the page. */
    crumbs?: Crumb[]
  },
): JsonLdNode[] => {
  const config = page.jsonLd
  if (config?.disabled) return []

  const url = absoluteUrl(ctx.siteUrl, path)
  const name = page.meta?.title || page.title || ctx.settings?.website?.name || 'Fuzzler'
  const description = page.meta?.description
  const nodes: JsonLdNode[] = []

  const mode = config?.eventMode || 'inherit'
  const eventSource =
    mode === 'custom'
      ? config?.event
      : mode === 'site' || (mode === 'inherit' && siteEventApplies(ctx.settings, page, isHome))
        ? ctx.settings?.event
        : null
  const event = eventSource
    ? eventNode(ctx, eventSource, {
        url,
        name: page.title,
        description,
        image: page.meta?.image,
      })
    : null

  const breadcrumb = !isHome && config?.breadcrumbs !== false

  nodes.push(
    webPageNode(ctx, {
      type: config?.pageType,
      url,
      name,
      description,
      image: page.meta?.image,
      datePublished: page.publishedAt,
      dateModified: page.updatedAt,
      breadcrumb,
      isHome,
      mainEntity: event ? ids.event(url) : undefined,
    }),
  )
  if (breadcrumb) {
    nodes.push(
      breadcrumbNode(ctx, url, [
        { name: labels.home, path: routes.home(ctx.locale) },
        ...(crumbs?.length ? crumbs : [{ name: page.title || name, path }]),
      ]),
    )
  }
  if (event) nodes.push(event)
  nodes.push(...customNodes(config?.custom))
  return nodes
}

export const postGraph = (
  ctx: JsonLdContext,
  post: Partial<Post>,
  { path, labels }: { path: string; labels: { home: string; news: string } },
): JsonLdNode[] => {
  const config = post.jsonLd
  if (config?.disabled) return []

  const url = absoluteUrl(ctx.siteUrl, path)
  const headline = post.title || post.meta?.title || ''
  const description = post.meta?.description || post.description || post.lead
  const imageMedia = post.meta?.image ?? post.heroImage
  const image = mediaUrl(ctx.siteUrl, imageMedia)
  const breadcrumb = config?.breadcrumbs !== false
  const categories = (post.categories ?? [])
    .map((c) => (typeof c === 'object' ? (c as Category).title : null))
    .filter((t): t is string => Boolean(t))
  const authors = (post.populatedAuthors ?? [])
    .map((a) => a.name)
    .filter((n): n is string => Boolean(n))
    .map((name) => ({ '@type': 'Person', name }))

  const nodes: JsonLdNode[] = [
    webPageNode(ctx, {
      url,
      name: post.meta?.title || headline,
      description,
      image: imageMedia,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      breadcrumb,
      mainEntity: ids.article(url),
    }),
    clean({
      '@type': config?.articleType || 'BlogPosting',
      '@id': ids.article(url),
      headline: headline.slice(0, 110),
      description,
      image: image ? [image] : undefined,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt || post.publishedAt,
      inLanguage: localeTags[ctx.locale],
      author: authors.length ? authors : { '@id': ids.organization(ctx.siteUrl) },
      publisher: { '@id': ids.organization(ctx.siteUrl) },
      mainEntityOfPage: { '@id': ids.webpage(url) },
      isPartOf: { '@id': ids.website(ctx.siteUrl) },
      articleSection: categories.length ? categories : undefined,
      keywords: categories.length ? categories.join(', ') : undefined,
    }),
  ]
  if (breadcrumb) {
    nodes.push(
      breadcrumbNode(ctx, url, [
        { name: labels.home, path: routes.home(ctx.locale) },
        { name: labels.news, path: routes.posts(ctx.locale) },
        { name: headline, path },
      ]),
    )
  }
  nodes.push(...customNodes(config?.custom))
  return nodes
}

export const collectionPageGraph = (
  ctx: JsonLdContext,
  { path, name, description, crumbs }: { path: string; name: string; description?: string; crumbs: Crumb[] },
): JsonLdNode[] => {
  const url = absoluteUrl(ctx.siteUrl, path)
  return [
    webPageNode(ctx, { type: 'CollectionPage', url, name, description, breadcrumb: crumbs.length > 1 }),
    ...(crumbs.length > 1 ? [breadcrumbNode(ctx, url, crumbs)] : []),
  ]
}

/** Editor-provided JSON-LD: an object, an array of objects or `{ "@graph": [...] }`. */
export const customNodes = (value: unknown): JsonLdNode[] => {
  if (!value || typeof value !== 'object') return []
  const list = Array.isArray(value)
    ? value
    : Array.isArray((value as { '@graph'?: unknown })['@graph'])
      ? (value as { '@graph': unknown[] })['@graph']
      : [value]
  return list
    .filter(
      (node): node is JsonLdNode =>
        Boolean(node) && typeof node === 'object' && !Array.isArray(node) && '@type' in node,
    )
    .map(({ '@context': _context, ...node }) => node as JsonLdNode)
}
