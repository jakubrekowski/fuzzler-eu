import React from 'react'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

import type {
  AlbumBoardBlock as AlbumBoardProps,
  ArchiveHeaderBlock as ArchiveHeaderProps,
  EditionOutlineBlock as EditionOutlineProps,
  EditionTeaserBlock as EditionTeaserProps,
  Photo,
  Season,
} from '@/payload-types'
import { defaultLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { formatNumber } from '@/i18n/format'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { getPageContext } from '@/archive/pageContext'
import { editionGroupOf, editionPageOf, getPageTree, pagePathOf } from '@/archive/pageTree'
import { getEdition, getSeasons, type EditionData } from '@/archive/data'
import { seasonDates, seasonName, seasonTab, seasonYear } from '@/archive/format'
import { ArchiveDefs, Binder, Clip } from '@/archive/components/ArchiveDefs'
import { authorName, Pile, VideoPrint, photoAlt } from '@/archive/components/Prints'

const idOf = (v: number | { id: number } | null | undefined) =>
  v == null ? null : typeof v === 'object' ? v.id : v

const ctx = () => getPageContext() ?? { locale: defaultLocale, draft: false, skin: 'default' as const, id: undefined }

/** Season of a block: picked in the block, else the edition of the page it sits on. */
const blockSeason = async (season: number | Season | null | undefined): Promise<number | null> => {
  const picked = idOf(season)
  if (picked) return picked
  const { id, draft } = ctx()
  if (!id) return null
  const tree = await getPageTree(draft)
  return tree.get(id)?.edition ?? null
}

/** Archive blocks outside the archive skin (e.g. home) bring their own SVG defs. */
const OwnDefs = () => (ctx().skin === 'archive' ? null : <ArchiveDefs />)

const photoSrc = (photo: Photo, widths: ('thumb' | 'medium' | 'large')[]) => {
  const cands = widths
    .map((w) => photo.sizes?.[w])
    .filter((s): s is NonNullable<typeof s> => Boolean(s?.url && s.width))
  const src = getMediaUrl((cands[cands.length - 1]?.url ?? photo.url) || '', photo.updatedAt)
  const srcSet = cands.map((c) => `${getMediaUrl(c.url!, photo.updatedAt)} ${c.width}w`).join(', ')
  return { src, srcSet: srcSet || undefined }
}

const Photograph: React.FC<{ photo: Photo; alt: string; widths: ('thumb' | 'medium' | 'large')[]; sizes: string }> = ({
  photo,
  alt,
  widths,
  sizes,
}) => {
  const { src, srcSet } = photoSrc(photo, widths)
  return (
    // eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP variants
    <img
      alt={alt}
      decoding="async"
      height={photo.height ?? undefined}
      loading="lazy"
      sizes={sizes}
      src={src}
      srcSet={srcSet}
      style={photo.lqip ? { backgroundImage: `url(${photo.lqip})`, backgroundSize: 'cover' } : undefined}
      width={photo.width ?? undefined}
    />
  )
}

/** Cover of an edition: the season's photo, else the top print of the first official album. */
const editionCover = (data: EditionData): Photo | null => {
  const cover = data.season.cover
  if (cover && typeof cover === 'object') return cover
  const official = data.albums.find((a) => a.album.kind === 'official' && a.prints[0])
  return official?.prints[0] ?? data.albums.find((a) => a.prints[0])?.prints[0] ?? null
}

const groupPathFor = async (seasonIds: number[]) => {
  const { draft, locale } = ctx()
  const tree = await getPageTree(draft)
  for (const id of seasonIds) {
    const page = editionPageOf(tree, id)
    if (page?.parent) return pagePathOf(tree, page.parent, locale)
  }
  return null
}

/* ------------------------------------------------------------------------------------------ */
/* Edition teaser (home)                                                                       */
/* ------------------------------------------------------------------------------------------ */

export const EditionTeaserBlock: React.FC<EditionTeaserProps> = async (props) => {
  const { locale, draft } = ctx()
  const t = getDictionary(locale).editions
  const many = props.mode === 'many'
  const seasons = (await getSeasons(locale, props.seasons as (number | Season)[] | null)).slice(0, many ? 3 : 1)
  if (!seasons.length) return null

  const editions = (await Promise.all(seasons.map((s) => getEdition(s.id, locale, draft)))).filter(
    (e): e is EditionData => Boolean(e),
  )
  const tree = await getPageTree(draft)
  const archiveId = idOf(props.archivePage as number | { id: number } | null)
  const archivePath =
    (archiveId ? pagePathOf(tree, archiveId, locale) : null) ?? (await groupPathFor(seasons.map((s) => s.id)))

  if (!many) {
    const e = editions[0]
    if (!e) return null
    const year = seasonYear(e.season)
    const cover = editionCover(e)
    return (
      <section className="ak-prev ak-scope">
        <OwnDefs />
        <div className="ak-wrap">
          <div>
            <div className="ak-kicker">{props.kicker || t.prevEdition}</div>
            <h2>{props.heading || t.thatWas(year)}</h2>
            {(props.lead || e.season.tagline) && <p className="ak-lead">{props.lead || e.season.tagline}</p>}
            <div className="ak-facts">
              {e.season.attendees ? (
                <div>
                  <b>{formatNumber(locale, e.season.attendees)}</b>
                  {t.attendees}
                </div>
              ) : null}
              {e.counts.photos ? (
                <div>
                  <b>{formatNumber(locale, e.counts.photos)}</b>
                  {t.photosLabel}
                </div>
              ) : null}
              {e.counts.videos ? (
                <div>
                  <b>{e.counts.videos}</b>
                  {t.videosLabel}
                </div>
              ) : null}
            </div>
            <div className="ak-cta-row">
              {e.path && (
                <a className="ak-btn" href={e.path}>
                  {t.openFolder(year)}
                </a>
              )}
              {archivePath && (
                <a className="ak-btn ak-btn--ghost" href={archivePath}>
                  {t.allEditions}
                </a>
              )}
            </div>
          </div>
          <div className="ak-stage">
            <a
              aria-label={t.folderLabel(seasonName(e.season, locale), year)}
              className="ak-folder"
              href={e.path ?? archivePath ?? '#'}
            >
              <span className="ak-folder__back" />
              <span className="ak-folder__tab">{seasonTab(e.season, locale)}</span>
              <span className="ak-folder__sheet ak-paper" />
              <span className="ak-folder__front">
                {cover && (
                  <span className="ak-f-cover">
                    <Clip />
                    <Photograph
                      alt={photoAlt(cover, seasonName(e.season, locale))}
                      photo={cover}
                      sizes="(max-width: 1000px) 44vw, 290px"
                      widths={['thumb', 'medium']}
                    />
                  </span>
                )}
                <span className="ak-f-label">
                  <span className="ak-label">Fuzzler · {seasonName(e.season, locale)}</span>
                  {seasonDates(e.season) && <span className="ak-label">{seasonDates(e.season)}</span>}
                </span>
                <span className="ak-stamp ak-f-stamp">{t.archivedStamp}</span>
              </span>
            </a>
            {(props.note || e.counts.photos > 0) && (
              <div aria-hidden={!props.note} className="ak-postit ak-f-post">
                {props.note || t.inside(e.counts.photos, e.counts.videos)}
              </div>
            )}
          </div>
        </div>
      </section>
    )
  }

  // Oldest on the left, like folders thrown on the table in order.
  const table = [...editions].reverse()
  return (
    <section className="ak-many ak-scope">
      <OwnDefs />
      <div className="ak-wrap">
        <div className="ak-head">
          <div>
            {props.kicker && <div className="ak-kicker">{props.kicker}</div>}
            <h2>{props.heading || t.pastEditions}</h2>
            {props.lead && <p>{props.lead}</p>}
          </div>
          {archivePath && (
            <a className="ak-btn ak-btn--ghost" href={archivePath}>
              {t.wholeArchive}
            </a>
          )}
        </div>
        <div className={`ak-table ak-table--${table.length}`}>
          {table.map((e) => {
            const cover = editionCover(e)
            const year = seasonYear(e.season)
            const pilot = e.season.number === 0
            return (
              <a
                aria-label={t.folderLabel(seasonName(e.season, locale), year)}
                className="ak-folder"
                href={e.path ?? archivePath ?? '#'}
                key={e.season.id}
              >
                <span className="ak-folder__back" />
                <span className="ak-folder__tab">{seasonTab(e.season, locale)}</span>
                <span className="ak-folder__sheet ak-paper" />
                <span className="ak-folder__front">
                  {cover && (
                    <span className="ak-mini-cover">
                      <Photograph alt="" photo={cover} sizes="(max-width: 1000px) 46vw, 220px" widths={['thumb', 'medium']} />
                    </span>
                  )}
                  <span className="ak-mini-meta">
                    <strong>{year || seasonName(e.season, locale)}</strong>
                    {e.season.attendees ? <>{t.people(e.season.attendees)}<br /></> : null}
                    {[e.counts.photos ? t.photos(e.counts.photos) : null, e.counts.videos ? t.videos(e.counts.videos) : null]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                  <span className={`ak-stamp ak-mini-stamp ${pilot ? 'ak-stamp--blue' : ''}`}>
                    {pilot ? t.pilot : t.archived}
                  </span>
                </span>
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Archive header with edition tabs                                                            */
/* ------------------------------------------------------------------------------------------ */

export const ArchiveHeaderBlock: React.FC<ArchiveHeaderProps> = async (props) => {
  const { id, locale, draft } = ctx()
  const t = getDictionary(locale).editions
  const tree = await getPageTree(draft)
  const { group, editions } = id ? editionGroupOf(tree, id) : { group: null, editions: [] }
  const onEdition = Boolean(id && tree.get(id)?.edition)
  const groupPath = onEdition && group ? pagePathOf(tree, group.id, locale) : null

  let tabs: { id: number; href: string; label: string; start: string }[] = []
  if (props.showEditions !== false && editions.length) {
    const payload = await getPayload({ config: configPromise })
    const { docs } = await payload.find({
      collection: 'seasons',
      where: { id: { in: editions.map((e) => e.edition!) } },
      depth: 0,
      locale,
      limit: 50,
      joins: false,
      select: { title: true, number: true, startDate: true, endDate: true },
    })
    tabs = editions
      .map((page) => {
        const season = docs.find((s) => s.id === page.edition) as Season | undefined
        const href = pagePathOf(tree, page.id, locale)
        return season && href
          ? { id: page.id, href, label: seasonTab(season, locale), start: season.startDate ?? '' }
          : null
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .sort((a, b) => b.start.localeCompare(a.start))
  }

  const label = props.label || 'Archiwum Fuzzlera'
  return (
    <section className="ak-hero">
      <div className="ak-wrap">
        {groupPath ? (
          <a className="ak-dymo" href={groupPath}>
            {label}
          </a>
        ) : (
          <span className="ak-dymo">{label}</span>
        )}
        <h1>
          {props.title}
          {props.accent && (
            <>
              {' '}
              <span>{props.accent}</span>
            </>
          )}
        </h1>
        {props.note && (
          <div className="ak-postit">
            <span className="ak-tape" />
            {props.note}
          </div>
        )}
        {tabs.length > 0 && (
          <nav aria-label={t.editions}>
            <ul className="ak-tabs">
              {tabs.map((tab) => (
                <li key={tab.id}>
                  <a aria-current={tab.id === id ? 'page' : undefined} href={tab.href}>
                    {tab.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Edition outline                                                                             */
/* ------------------------------------------------------------------------------------------ */

const editionNumber = async (season: Season, locale: (typeof defaultLocale)) => {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'seasons',
    where: { archived: { equals: true } },
    sort: 'startDate',
    depth: 0,
    limit: 100,
    locale,
    joins: false,
    select: { startDate: true },
  })
  const i = docs.findIndex((d) => d.id === season.id)
  return i >= 0 ? { n: i + 1, total: docs.length } : null
}

export const EditionOutlineBlock: React.FC<EditionOutlineProps> = async (props) => {
  const { locale, draft, id: pageId } = ctx()
  const t = getDictionary(locale).editions
  const seasonId = await blockSeason(props.season as number | Season | null)
  if (!seasonId) return null
  const data = await getEdition(seasonId, locale, draft)
  if (!data) return null
  const { season, path } = data
  const onOwnPage = Boolean(pageId && path && (await getPageTree(draft)).get(pageId)?.edition === seasonId)

  const cover = editionCover(data)
  const pos = await editionNumber(season, locale)
  const official = data.albums.filter((a) => a.album.kind === 'official')
  const community = data.albums.filter((a) => a.album.kind === 'community')
  const officialCount = official.reduce((n, a) => n + a.photoCount, 0)
  const communityCount = community.reduce((n, a) => n + a.photoCount, 0)
  const boardHref = path ? `${path}#albumy` : null
  const firstOfficial = official.length === 1 && official[0].href && !official[0].external ? official[0].href : boardHref
  const summary = props.summary || season.summary
  const limit = props.pileLimit ?? 4
  const flip = props.photoSide === 'left'
  const name = seasonName(season, locale)

  const index = [
    !onOwnPage && path ? { label: t.report, href: path, n: null } : null,
    official.length ? { label: t.official, href: firstOfficial, n: officialCount } : null,
    community.length ? { label: t.community, href: boardHref, n: communityCount } : null,
    data.videos.length ? { label: t.video, href: boardHref, n: data.videos.length } : null,
  ].filter((x): x is NonNullable<typeof x> => Boolean(x && x.href))

  const where = [seasonDates(season), season.location].filter(Boolean).join(' · ')
  return (
    <section className={`ak-ed ${flip ? 'ak-ed--flip' : ''}`} id={`edycja-${season.slug}`}>
      <OwnDefs />
      <div className="ak-wrap">
        <div className="ak-ed-text">
          {pos && <div className="ak-no">{t.editionOf(pos.n, pos.total)}</div>}
          <h2>{path && !onOwnPage ? <a href={path}>{name}</a> : name}</h2>
          {where && <span className="ak-stamp ak-stamp--double ak-when">{where}</span>}
          <div className="ak-sheet ak-paper">
            <span className="ak-cup" />
            <span className="ak-tape" />
            <span className={`ak-stamp ${season.number === 0 ? 'ak-stamp--blue' : ''}`}>
              {season.number === 0 ? t.pilot : t.archived}
            </span>
            {summary && <p>{summary}</p>}
            {index.length > 0 && (
              <ul className="ak-index">
                {index.map((item) => (
                  <li key={item.label}>
                    <a href={item.href!}>
                      <span className="ak-t">{item.label}</span>
                      <span className="ak-dots" />
                      {item.n != null && <span className="ak-n">{formatNumber(locale, item.n)}</span>}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className="ak-ed-photo">
          {cover && (
            <div className="ak-print">
              <Binder />
              <Photograph
                alt={photoAlt(cover, name)}
                photo={cover}
                sizes="(max-width: 1000px) 92vw, 570px"
                widths={['medium', 'large']}
              />
            </div>
          )}
        </div>

        {props.showCommunity !== false && community.length > 0 && (
          <div className="ak-strip">
            <h3>{t.community}</h3>
            <div className="ak-piles">
              {community.slice(0, limit).map((pile) => {
                const who = authorName(pile.album.author) ?? pile.album.title
                const sub = pile.external ? `${platformName(pile.album.platform)} ↗` : t.photos(pile.photoCount)
                return pile.href ? (
                  <a
                    className="ak-pcell"
                    href={pile.href}
                    key={pile.album.id}
                    {...(pile.external ? { rel: 'external noopener', target: '_blank' } : {})}
                  >
                    <Pile caption={false} pile={pile} width="150px" />
                    <span className="ak-who">
                      {who}
                      <small>{sub}</small>
                    </span>
                    {pile.external && <span className="sr-only"> {t.newTab}</span>}
                  </a>
                ) : null
              })}
            </div>
          </div>
        )}

        {props.showVideos !== false && data.videos.length > 0 && (
          <div className="ak-strip">
            <h3>{t.communityVideos}</h3>
            <div className="ak-piles">
              {data.videos.slice(0, 3).map((v) => (
                <VideoPrint key={v.id} video={v} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

const platformName = (id?: string | null) => {
  const map: Record<string, string> = {
    'google-photos': 'Google Photos',
    flickr: 'Flickr',
    icloud: 'iCloud',
    'google-drive': 'Google Drive',
    youtube: 'YouTube',
    vimeo: 'Vimeo',
    instagram: 'Instagram',
    telegram: 'Telegram',
  }
  return (id && map[id]) || 'Link'
}

/* ------------------------------------------------------------------------------------------ */
/* Album board                                                                                 */
/* ------------------------------------------------------------------------------------------ */

export const AlbumBoardBlock: React.FC<AlbumBoardProps> = async (props) => {
  const { locale, draft } = ctx()
  const t = getDictionary(locale).editions
  const seasonId = await blockSeason(props.season as number | Season | null)
  if (!seasonId) return null
  const data = await getEdition(seasonId, locale, draft)
  if (!data) return null

  const kinds = (p: EditionData['albums'][number]) =>
    [
      p.album.kind,
      p.external ? 'external' : null,
      p.videoCount > 0 || p.album.platform === 'youtube' || p.album.platform === 'vimeo' ? 'video' : null,
    ]
      .filter(Boolean)
      .join(' ')
  const looseVideos = data.videos.filter((v) => !v.album)
  const count = (k: string) => data.albums.filter((p) => kinds(p).split(' ').includes(k)).length + (k === 'video' ? looseVideos.length : 0)
  const filters = [
    { id: 'all', label: t.all, n: data.albums.length + looseVideos.length },
    { id: 'official', label: t.kindOfficial, n: count('official') },
    { id: 'community', label: t.kindCommunity, n: count('community') },
    { id: 'video', label: t.kindVideo, n: count('video') },
    { id: 'external', label: t.kindExternal, n: count('external') },
  ].filter((f) => f.id === 'all' || f.n > 0)
  const showFilters = props.showFilters !== false && filters.length > 2

  const stamp = [
    data.counts.photos ? t.photos(data.counts.photos) : null,
    data.counts.videos ? t.videos(data.counts.videos) : null,
    data.counts.authors ? t.authors(data.counts.authors) : null,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <section className="ak-gal" id="albumy">
      <OwnDefs />
      <div className="ak-wrap">
        <div className="ak-top">
          <h2>{props.heading || t.board}</h2>
          {stamp && (
            <span className="ak-stamp ak-stamp--double" style={{ fontSize: 18 }}>
              {stamp}
            </span>
          )}
        </div>

        {showFilters &&
          filters.map((f) => (
            <input
              aria-hidden="true"
              className="ak-filter"
              defaultChecked={f.id === 'all'}
              id={`ak-f-${f.id}`}
              key={f.id}
              name="ak-filter"
              tabIndex={-1}
              type="radio"
            />
          ))}
        {showFilters && (
          <div aria-label={t.filters} className="ak-tabs" role="group">
            {filters.map((f) => (
              <label htmlFor={`ak-f-${f.id}`} key={f.id}>
                {f.label} <span>{f.n}</span>
              </label>
            ))}
          </div>
        )}

        {data.albums.length === 0 && looseVideos.length === 0 ? (
          <p className="ak-board-empty">{t.emptyBoard}</p>
        ) : (
          <ul className="ak-board">
            {data.albums.map((pile, i) => {
              const sub = pile.external
                ? [platformName(pile.album.platform), pile.photoCount ? t.photos(pile.photoCount) : null]
                    .filter(Boolean)
                    .join(' · ')
                : [pile.album.kind === 'official' ? t.albumOfficial : t.albumCommunity, t.photos(pile.photoCount)].join(' · ')
              const body = (
                <>
                  <Pile eager={i < 4} pile={pile} width="(max-width: 1000px) 45vw, 260px" />
                  <span className="ak-meta">
                    <b>
                      {pile.album.title}
                      {pile.external ? ' ↗' : ''}
                    </b>
                    <span>{sub}</span>
                  </span>
                </>
              )
              return (
                <li data-kind={kinds(pile)} key={pile.album.id}>
                  {pile.href ? (
                    <a
                      className="ak-pcell"
                      href={pile.href}
                      {...(pile.external ? { rel: 'external noopener', target: '_blank' } : {})}
                    >
                      {body}
                      {pile.external && <span className="sr-only"> {t.newTab}</span>}
                    </a>
                  ) : (
                    <div className="ak-pcell">{body}</div>
                  )}
                </li>
              )
            })}
            {looseVideos.map((v) => (
              <li data-kind="video external" key={`v-${v.id}`} style={{ gridColumn: 'span 2' }}>
                <VideoPrint video={v} width={300} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
