'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import type { Post } from '@/payload-types'
import { PostHeroImage } from '@/components/PostHeroImage'
import { Sticker } from '@/components/ui/sticker'
import { POST_GRID_CLASS, PostTeaser } from '@/components/PostTeaser'
import { buttonVariants } from '@/components/ui/button'
import { HighlightedText } from '@/components/HighlightedText'
import { getPrimaryCategory } from '@/utilities/categoryBadge'
import { getPostSeason } from '@/utilities/seasons'
import { useHeaderTheme } from '@/providers/HeaderTheme'
import { getReadingTimeMinutes } from '@/utilities/readingTime'
import { ThemeDecor } from '@/themes/decor'
import { Binder } from '@/archive/components/ArchiveDefs'
import { cn } from '@/utilities/ui'
import { useDictionary, useLocale } from '@/i18n/client'
import type { Locale } from '@/i18n/config'
import { formatDate } from '@/i18n/format'
import { routes } from '@/i18n/paths'

/* ─── layout ─── */

/** Fixed header (~96px) + gap below header when sidebars stick */
const ARTICLE_STICKY_TOP = '7.75rem'

const articleSidebarClass =
  'lg:sticky lg:z-10 lg:self-start lg:max-h-[calc(100dvh-var(--article-sticky-top)-2rem)] lg:overflow-y-auto lg:overscroll-y-contain'

/* ─── helpers ─── */

const GRADIENTS = [
  'from-indigo to-red',
  'from-orange to-red',
  'from-green to-indigo',
  'from-indigo-deep to-orange',
  'from-red to-indigo-deep',
  'from-orange to-green',
]
function pickGradient(seed: string | number) {
  const s = String(seed)
  const h = s.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  return GRADIENTS[Math.abs(h) % GRADIENTS.length]!
}

function fmtDate(locale: Locale, iso?: string | null) {
  return formatDate(locale, iso, { day: '2-digit', month: '2-digit', year: 'numeric' })
}

function authorInitial(name?: string | null) {
  return (name ?? 'A').charAt(0).toUpperCase()
}

/* ═══════════════════════════════════ ROOT ═══════════════════════════════════ */

interface Props {
  post: Post
  /** Article body, rendered on the server (keeps the Lexical renderer out of the client bundle). */
  body: React.ReactNode
  relatedPosts: Post[]
}

export const FuzzArticleClient: React.FC<Props> = ({ post, body, relatedPosts }) => {
  const { setHeaderTheme } = useHeaderTheme()
  const locale = useLocale()
  const t = useDictionary()
  useEffect(() => {
    setHeaderTheme('dark')
  }, [setHeaderTheme])

  const { title, heroImage, creditNote, populatedAuthors, publishedAt, lead } = post
  const category = getPrimaryCategory(post)
  const cat = category?.title ?? ''
  const season = getPostSeason(post)
  const archivedSeason = season?.archived ? season : null
  const gradient = pickGradient(post.id)
  const author = populatedAuthors?.[0]
  const authorName = author?.name ?? t.article.editorial
  const readingMinutes = getReadingTimeMinutes(post.content)
  const displayLead = lead || post.description || null

  return (
    <>
      {/* ── HERO ─────────────────────────────────────────────── */}
      <section
        className={cn(
          'fz-article-hero isolate relative pt-[calc(var(--header-h)+3rem)]',
          !archivedSeason && 'bg-brand-glow overflow-hidden border-b border-veil/10',
        )}
      >
        {!archivedSeason && <ThemeDecor slot="hero" />}
        <div className="max-w-[980px] mx-auto px-7">
          {/* breadcrumbs */}
          <nav className="meta mb-6 flex items-center gap-2" aria-label={t.common.breadcrumbs}>
            <Link href={routes.home(locale)} className="transition-colors hover:text-orange">
              Fuzzler
            </Link>
            <span aria-hidden>/</span>
            <Link href={routes.posts(locale)} className="transition-colors hover:text-orange">
              {t.common.news}
            </Link>
            <span aria-hidden>/</span>
            {archivedSeason && (
              <>
                <Link
                  href={routes.seasonArchive(locale, archivedSeason.slug)}
                  className="transition-colors hover:text-orange"
                >
                  {archivedSeason.title}
                </Link>
                <span aria-hidden>/</span>
              </>
            )}
            <span className="max-w-[20ch] truncate text-cream">
              <HighlightedText>{title}</HighlightedText>
            </span>
          </nav>

          {/* category badge */}
          <div className="mb-6 flex flex-wrap items-center gap-4">
            {cat && (
              <Sticker color="orange" rotate={-3}>
                {cat}
              </Sticker>
            )}
            {archivedSeason && (
              <Link href={routes.seasonArchive(locale, archivedSeason.slug)} className="ak-dymo">
                {t.seasons.archive} · {archivedSeason.title}
              </Link>
            )}
            <span className="meta">
              {fmtDate(locale, publishedAt)} · {t.posts.readingTime(readingMinutes)}
            </span>
          </div>

          {/* title */}
          <h1
            className="font-rajdhani font-bold uppercase leading-[1] tracking-tight text-cream mb-5"
            style={{ fontSize: 'clamp(36px,5.6vw,72px)' }}
          >
            <HighlightedText>{title}</HighlightedText>
          </h1>

          {/* lede */}
          {displayLead && (
            <p className="text-cream-dim text-xl leading-relaxed max-w-[62ch] mb-7">
              <HighlightedText>{displayLead}</HighlightedText>
            </p>
          )}

          {/* byline */}
          <div className="flex flex-wrap items-center gap-4 py-5 border-t border-b border-veil/10 mb-10">
            <div className="flex items-center gap-3.5">
              {/* avatar */}
              <div className="fz-avatar w-11 h-11 rounded-full bg-gradient-to-br from-orange to-red grid place-items-center font-bold text-on-accent text-lg shrink-0">
                {authorInitial(authorName)}
              </div>
              <div>
                <div className="font-bold uppercase tracking-[0.04em] text-cream">{authorName}</div>
                <div className="meta">
                  {t.article.editorial} · {fmtDate(locale, publishedAt)}
                </div>
              </div>
            </div>
          </div>

          {(heroImage || !archivedSeason) && (
            <div className={archivedSeason ? 'ak-print fz-article-photo' : undefined}>
              {archivedSeason && <Binder />}
              <PostHeroImage
                hatch={!archivedSeason}
                heroImage={heroImage}
                gradient={gradient}
                priority
                size="100vw"
                className={archivedSeason ? undefined : 'rounded-t-2xl'}
              >
                {creditNote?.trim() && (
                  <span className="meta absolute bottom-4 left-4 z-10 max-w-[min(90%,48ch)] text-cream/80">
                    <HighlightedText>{creditNote.trim()}</HighlightedText>
                  </span>
                )}
              </PostHeroImage>
            </div>
          )}
        </div>
      </section>

      {/* ── 3-COLUMN LAYOUT ──────────────────────────────────── */}
      <div
        className="fuzz-layout-grid max-w-[1180px] mx-auto px-7 py-12 min-w-0 items-start"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 240px) minmax(0, 1fr) minmax(0, 240px)',
          gap: '32px',
          ['--article-sticky-top' as string]: ARTICLE_STICKY_TOP,
        }}
      >
        {/* TOC — hidden on mobile, sticky on desktop */}
        <TocSidebar post={post} />

        <article className={cn('fuzz-article-body min-w-0', archivedSeason && 'fz-sheet')}>
          {body}
        </article>

        {/* Meta sidebar */}
        <MetaSidebar post={post} />
      </div>

      {/* ── RELATED POSTS ────────────────────────────────────── */}
      {relatedPosts.length > 0 && (
        <section className={cn('py-20', !archivedSeason && 'border-t border-veil/10')}>
          <div className="container max-w-[1180px]">
            <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <h2 className="h-section text-4xl md:text-5xl">
                {archivedSeason ? t.editions.morePostsLead : t.article.readNextLead}{' '}
                <span className="text-orange">
                  {archivedSeason ? archivedSeason.title : t.article.readNextAccent}
                </span>
              </h2>
              <Link
                href={
                  archivedSeason
                    ? routes.seasonArchive(locale, archivedSeason.slug)
                    : routes.posts(locale)
                }
                className={buttonVariants({ variant: 'outline', className: 'shrink-0 self-start sm:self-end' })}
              >
                {archivedSeason ? t.editions.allSeasonPosts : t.article.allNews}
              </Link>
            </div>
            <div className={POST_GRID_CLASS}>
              {relatedPosts.map((p) => (
                <PostTeaser key={p.id} post={p} showSeason={!archivedSeason} locale={locale} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}

/* ═══════════════════════════════════ TOC ════════════════════════════════════ */

const TocSidebar: React.FC<{ post: Post }> = ({ post }) => {
  const season = getPostSeason(post)
  const locale = useLocale()
  const t = useDictionary()
  const [activeId, setActiveId] = useState<string>('')

  useEffect(() => {
    const headings = Array.from(document.querySelectorAll<HTMLElement>('.fuzz-article-body h2[id]'))
    if (!headings.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting)
        if (visible.length) setActiveId(visible[0]!.target.id)
      },
      { rootMargin: '-124px 0px -55% 0px' },
    )
    headings.forEach((h) => observer.observe(h))
    return () => observer.disconnect()
  }, [])

  // Extract headings from content — only works if RichText renders h2 with id
  // We render a static fallback list based on h2 text nodes
  const headings = useRef<{ id: string; text: string }[]>([])

  useEffect(() => {
    headings.current = Array.from(
      document.querySelectorAll<HTMLElement>('.fuzz-article-body h2'),
    ).map((el) => {
      if (!el.id) {
        el.id =
          el.textContent
            ?.toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^a-z0-9-]/g, '') ?? ''
      }
      return { id: el.id, text: el.textContent ?? '' }
    })
  }, [])

  return (
    <aside
      className={['fz-article-side hidden lg:block', articleSidebarClass, 'top-[var(--article-sticky-top)]'].join(
        ' ',
      )}
    >
      <p className="meta mb-4">{t.article.inThisPost}</p>
      <TocList activeId={activeId} />

      {/* Back link */}
      <div className="mt-8 pt-6 border-t border-veil/[0.08]">
        <Link
          href={season?.archived ? routes.seasonArchive(locale, season.slug) : routes.posts(locale)}
          className="meta flex items-center gap-2 transition-colors hover:text-orange"
        >
          {season?.archived ? t.editions.allSeasonPosts : t.article.allNews}
        </Link>
      </div>
    </aside>
  )
}

/* Separate client component so it can re-render on activeId changes */
const TocList: React.FC<{ activeId: string }> = ({ activeId }) => {
  const [items, setItems] = useState<{ id: string; text: string }[]>([])

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.fuzz-article-body h2'))
    setItems(
      els.map((el) => {
        if (!el.id) {
          el.id =
            el.textContent
              ?.toLowerCase()
              .replace(/\s+/g, '-')
              .replace(/[^a-z0-9-]/g, '') ?? ''
        }
        return { id: el.id, text: el.textContent ?? '' }
      }),
    )
  }, [])

  if (!items.length) return null

  return (
    <ol className="list-none flex flex-col gap-2" style={{ counterReset: 't' }}>
      {items.map(({ id, text }, i) => (
        <li key={id} style={{ counterIncrement: 't' }}>
          <a
            href={`#${id}`}
            onClick={(e) => {
              e.preventDefault()
              document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }}
            className={[
              'flex gap-2.5 items-start py-1.5 pl-3 border-l-2 text-[15px] leading-snug transition-colors duration-150',
              activeId === id
                ? 'text-orange border-orange'
                : 'text-cream-dim border-veil/10 hover:text-cream hover:border-cream/30',
            ].join(' ')}
          >
            <span className="text-orange font-bold shrink-0 tabular-nums">
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="line-clamp-2">{text}</span>
          </a>
        </li>
      ))}
    </ol>
  )
}

/* ═══════════════════════════════════ META SIDEBAR ═══════════════════════════ */

const MetaSidebar: React.FC<{ post: Post }> = ({ post }) => {
  const locale = useLocale()
  const t = useDictionary()
  const { publishedAt, populatedAuthors } = post
  const category = getPrimaryCategory(post)
  const cat = category?.title ?? ''
  const authorName = populatedAuthors?.[0]?.name ?? t.article.editorial
  const readingMinutes = getReadingTimeMinutes(post.content)

  const facts: { label: string; value: string }[] = [
    { label: t.article.facts.date, value: fmtDate(locale, publishedAt) || '—' },
    { label: t.article.facts.author, value: authorName },
    { label: t.article.facts.time, value: t.posts.readingTimeShort(readingMinutes) },
    { label: t.article.facts.category, value: cat || '—' },
  ]

  return (
    <aside
      className={[
        'fz-article-side hidden lg:flex w-full min-w-0 max-w-full flex-col gap-4',
        articleSidebarClass,
        'top-[var(--article-sticky-top)]',
      ].join(' ')}
    >
      {/* Facts card */}
      <div className="w-full min-w-0 max-w-full border-t border-veil/15">
        <dl className="flex flex-col">
          {facts.map(({ label, value }, index) => (
            <div
              key={label}
              className={[
                'grid grid-cols-[minmax(4.5rem,auto)_minmax(0,1fr)] gap-x-3 gap-y-0.5 py-2.5 text-sm',
                index < facts.length - 1 ? 'border-b border-veil/10' : '',
              ].join(' ')}
            >
              <dt className="meta shrink-0">
                {label}
              </dt>
              <dd className="min-w-0 font-bold uppercase tracking-[0.04em] text-cream text-right leading-snug break-words">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  )
}
