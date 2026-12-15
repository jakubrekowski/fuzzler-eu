import React from 'react'

import type { Season } from '@/payload-types'
import type { Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { routes } from '@/i18n/paths'
import { JsonLd } from '@/components/JsonLd'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { getJsonLdContext } from '@/utilities/jsonLd/context'
import { absoluteUrl, breadcrumbNode, ids, webPageNode, type Crumb, type JsonLdNode } from '@/utilities/jsonLd/graph'
import { albumLicense } from '../licenses'
import { ALBUM_PAGE_SIZE, albumPath } from '../albumPaths'
import type { AlbumPageData } from '../data'
import { seasonName } from '../format'
import { toGalleryPhoto } from '../galleryPhoto'
import type { PageSkin } from '../pageTree'
import { SkinFrame } from './SkinFrame'
import { AlbumGallery } from './AlbumGallery'
import { authorName, photoAlt, VideoPrint } from './Prints'

type Props = {
  data: AlbumPageData
  season: Season
  locale: Locale
  skin: PageSkin
  editionPath: string
  /** Parent pages for the breadcrumbs (group page, edition page). */
  crumbs: Crumb[]
}

/** Album page: every photo as an instax print, more loaded on scroll, with a preview dialog. */
export async function AlbumView({ data, season, locale, skin, editionPath, crumbs }: Props) {
  const t = getDictionary(locale).editions
  const common = getDictionary(locale).common
  const { album, photos, videos, page, totalPages, totalPhotos, authors } = data
  const path = albumPath(editionPath, album.slug, page)
  const ctx = await getJsonLdContext(locale)
  const url = absoluteUrl(ctx.siteUrl, path)

  const license = albumLicense(album)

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
        const who = authorName(p.author)
        return {
          '@type': 'ImageObject',
          contentUrl: absoluteUrl(ctx.siteUrl, getMediaUrl(p.url)),
          thumbnailUrl: p.sizes?.instax?.url ? absoluteUrl(ctx.siteUrl, p.sizes.instax.url) : undefined,
          width: p.width ?? undefined,
          height: p.height ?? undefined,
          caption: photoAlt(p, album.title),
          ...(who ? { creator: { '@type': 'Person', name: who }, creditText: who } : {}),
          ...(license.url ? { license: license.url } : {}),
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
            <span className="ak-stamp ak-stamp--info" style={{ fontSize: 18 }}>
              {[t.photos(totalPhotos), videos.length ? t.videos(videos.length) : null].filter(Boolean).join(' · ')}
            </span>
          </div>
          {album.description && <p className="ak-desc">{album.description}</p>}

          <div className="ak-bar">
            <span>
              <b>{album.kind === 'official' ? t.albumOfficial : t.albumCommunity}</b> · {t.photos(totalPhotos)}
            </span>
            <span>
              {authors.length > 0 && `${t.authorsLabel}: ${authors.join(', ')} · `}
              {t.licenseNote(license.label)}
            </span>
          </div>

          {videos.length > 0 && (
            <div className="ak-videos">
              {videos.map((v, i) => (
                <VideoPrint index={i} key={v.id} video={v} />
              ))}
            </div>
          )}

          <AlbumGallery
            album={{ id: album.id, title: album.title, url: albumPath(editionPath, album.slug) }}
            key={`${album.id}-${page}`}
            labels={{
              prevPage: t.prevPage,
              nextPage: t.nextPage(Math.min(ALBUM_PAGE_SIZE, totalPhotos - page * ALBUM_PAGE_SIZE)),
              loading: t.loadingPhotos,
              loadFailed: t.loadFailed,
              pagination: common.pagination,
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
            license={license}
            locale={locale}
            page={page}
            photos={photos.map((p) => toGalleryPhoto(p, album.title, locale))}
            reportHref={routes.page(locale, 'kontakt')}
            totalPages={totalPages}
            totalPhotos={totalPhotos}
          />

          {parent && (
            <div className="ak-back">
              <a className="ak-btn ak-btn--big" href={`${parent.path}#albumy`}>
                {t.backToFolder}
              </a>
            </div>
          )}

          <p className="ak-note">
            {t.reportPhoto} <a href={routes.page(locale, 'kontakt')}>{t.reportLink}</a>
          </p>
        </div>
      </section>
    </SkinFrame>
  )
}
