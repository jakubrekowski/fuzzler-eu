import React from 'react'

import type { Photo, Season } from '@/payload-types'
import type { Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { formatDate } from '@/i18n/format'
import { routes } from '@/i18n/paths'
import { JsonLd } from '@/components/JsonLd'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { getJsonLdContext } from '@/utilities/jsonLd/context'
import { absoluteUrl, breadcrumbNode, ids, webPageNode, type Crumb, type JsonLdNode } from '@/utilities/jsonLd/graph'
import { getLicense } from '../licenses'
import { ALBUM_PAGE_SIZE, albumPath, type AlbumPageData } from '../data'
import { seasonName } from '../format'
import type { PageSkin } from '../pageTree'
import { SkinFrame } from './SkinFrame'
import { Lightbox, type LightboxItem } from './Lightbox'
import { authorName, Instax, photoAlt, VideoPrint } from './Prints'

type Props = {
  data: AlbumPageData
  season: Season
  locale: Locale
  skin: PageSkin
  editionPath: string
  /** Parent pages for the breadcrumbs (group page, edition page). */
  crumbs: Crumb[]
}

const large = (photo: Photo) => {
  const cands = [photo.sizes?.medium, photo.sizes?.large].filter((s) => s?.url && s.width)
  const last = cands[cands.length - 1]
  return {
    src: getMediaUrl(last?.url ?? photo.url ?? '', photo.updatedAt),
    srcSet: cands.map((c) => `${getMediaUrl(c!.url!, photo.updatedAt)} ${c!.width}w`).join(', ') || undefined,
    width: last?.width ?? photo.width,
    height: last?.height ?? photo.height,
  }
}

/** Album page: every photo as an instax print, 60 per page, with a preview dialog. */
export async function AlbumView({ data, season, locale, skin, editionPath, crumbs }: Props) {
  const t = getDictionary(locale).editions
  const common = getDictionary(locale).common
  const { album, photos, videos, page, totalPages, totalPhotos } = data
  const path = albumPath(editionPath, album.slug, page)
  const ctx = await getJsonLdContext(locale)
  const url = absoluteUrl(ctx.siteUrl, path)

  const authors = [...new Set(photos.map((p) => authorName(p.author)).filter((a): a is string => Boolean(a)))]
  const albumLicense = getLicense(album.defaultLicense ?? photos[0]?.license)

  const items: LightboxItem[] = photos.map((p) => {
    const l = getLicense(p.license)
    return {
      id: p.id,
      ...large(p),
      alt: photoAlt(p, album.title),
      author: authorName(p.author),
      license: l.label,
      licenseUrl: l.url,
      date: p.takenAt ? formatDate(locale, p.takenAt, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Warsaw' }) : null,
      original: getMediaUrl(p.url, p.updatedAt),
      file: p.width && p.height ? `${p.width} × ${p.height}, WebP` : null,
    }
  })

  // ImageGallery with one ImageObject per photo: licence, creator and credit let image search
  // show the licence and author; the gallery is part of the edition page.
  const pageNode = webPageNode(ctx, {
    type: 'ImageGallery',
    url,
    name: `${album.title} · ${seasonName(season, locale)}`,
    description: album.description,
    breadcrumb: true,
  })
  const graph: JsonLdNode[] = [
    {
      ...pageNode,
      isPartOf: [{ '@id': ids.website(ctx.siteUrl) }, { '@id': ids.webpage(absoluteUrl(ctx.siteUrl, editionPath)) }],
      associatedMedia: photos.map((p) => {
        const l = getLicense(p.license)
        const who = authorName(p.author)
        return {
          '@type': 'ImageObject',
          contentUrl: absoluteUrl(ctx.siteUrl, getMediaUrl(p.url)),
          thumbnailUrl: p.sizes?.instax?.url ? absoluteUrl(ctx.siteUrl, p.sizes.instax.url) : undefined,
          width: p.width ?? undefined,
          height: p.height ?? undefined,
          caption: photoAlt(p, album.title),
          ...(who ? { creator: { '@type': 'Person', name: who }, creditText: who } : {}),
          ...(l.url ? { license: l.url } : {}),
          acquireLicensePage: absoluteUrl(ctx.siteUrl, routes.page(locale, 'kontakt')),
          copyrightNotice: who ? `© ${who}` : undefined,
          dateCreated: p.takenAt ?? undefined,
        }
      }),
    } as JsonLdNode,
    breadcrumbNode(ctx, url, [
      { name: common.home, path: routes.home(locale) },
      ...crumbs,
      { name: album.title, path: albumPath(editionPath, album.slug) },
    ]),
  ]

  const gridId = `ak-album-${album.id}`
  const parent = crumbs[crumbs.length - 1]
  return (
    <SkinFrame skin={skin}>
      <JsonLd graph={graph} />
      <section className="ak-album pt-below-header">
        <div className="ak-wrap">
          <nav aria-label={common.breadcrumbs} className="ak-crumbs">
            {crumbs.map((c, i) => (
              <React.Fragment key={c.path}>
                {i > 0 && ' / '}
                <a href={c.path}>{c.name}</a>
              </React.Fragment>
            ))}
          </nav>
          <div className="ak-top">
            <h1>{album.title}</h1>
            <span className="ak-stamp ak-stamp--double" style={{ fontSize: 18 }}>
              {[t.photos(totalPhotos), videos.length ? t.videos(videos.length) : null].filter(Boolean).join(' · ')}
            </span>
          </div>
          {album.description && <p className="ak-desc">{album.description}</p>}

          <div className="ak-bar">
            <span>
              <b>{album.kind === 'official' ? t.albumOfficial : t.albumCommunity}</b> · {t.photos(totalPhotos)}
              {totalPages > 1 ? ` · ${t.page(page, totalPages)}` : ''}
            </span>
            <span>
              {authors.length > 0 && `${t.authorsLabel}: ${authors.join(', ')} · `}
              {t.licenseNote(albumLicense.label)}
            </span>
          </div>

          {videos.length > 0 && (
            <div className="ak-videos">
              {videos.map((v) => (
                <VideoPrint key={v.id} video={v} width={300} />
              ))}
            </div>
          )}

          <ul className="ak-grid" id={gridId}>
            {photos.map((p, i) => {
              const l = getLicense(p.license)
              const who = authorName(p.author)
              return (
                <li id={`zdjecie-${p.id}`} key={p.id}>
                  <a data-lb={i} href={getMediaUrl(p.sizes?.large?.url ?? p.url, p.updatedAt)}>
                    <Instax
                      alt={photoAlt(p, album.title)}
                      caption={
                        <>
                          {who ?? ' '}
                          <span className="ak-lic">{l.short}</span>
                        </>
                      }
                      eager={i < 6}
                      photo={p}
                      width="(max-width: 560px) 45vw, (max-width: 1000px) 30vw, 180px"
                    />
                  </a>
                </li>
              )
            })}
          </ul>

          {totalPages > 1 && (
            <nav aria-label={common.pagination} className="ak-more">
              {page > 1 ? (
                <a className="ak-btn ak-btn--ghost" href={albumPath(editionPath, album.slug, page - 1)} rel="prev">
                  {t.prevPage}
                </a>
              ) : null}
              <span>{t.page(page, totalPages)}</span>
              {page < totalPages ? (
                <a className="ak-btn" href={albumPath(editionPath, album.slug, page + 1)} rel="next">
                  {t.nextPage(Math.min(ALBUM_PAGE_SIZE, totalPhotos - page * ALBUM_PAGE_SIZE))}
                </a>
              ) : null}
            </nav>
          )}

          <p className="ak-note">
            {t.reportPhoto} <a href={routes.page(locale, 'kontakt')}>{t.reportLink}</a>
            {parent ? (
              <>
                {' · '}
                <a href={parent.path}>← {parent.name}</a>
              </>
            ) : null}
          </p>
        </div>
      </section>
      <Lightbox
        albumTitle={album.title}
        gridId={gridId}
        items={items}
        labels={{
          close: common.close,
          author: t.lbAuthor,
          album: t.lbAlbum,
          date: t.lbDate,
          file: t.lbFile,
          license: t.lbLicense,
          download: t.download,
          prev: t.prevPhoto,
          next: t.nextPhoto,
          report: t.reportPhoto,
          reportLink: t.reportLink,
          photoOf: t.photoOf(-1, -2).replace('-1', '{n}').replace('-2', '{total}'),
        }}
        reportHref={routes.page(locale, 'kontakt')}
      />
    </SkinFrame>
  )
}
