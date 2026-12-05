'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { ActionButton } from '@/components/ActionButton'
import type { Post, SiteSetting } from '@/payload-types'
import { PostHeroImage } from '@/components/PostHeroImage'
import { CategoryBadge } from '@/components/CategoryBadge'
import { HighlightedText } from '@/components/HighlightedText'
import { getPrimaryCategory } from '@/utilities/categoryBadge'
import { useHeaderTheme } from '@/providers/HeaderTheme'
import {
  formatReadingTimePl,
  formatReadingTimeShortPl,
  getReadingTimeMinutes,
} from '@/utilities/readingTime'

/* ─── layout ─── */

/** Fixed header (~96px) + gap below header when sidebars stick */
const ARTICLE_STICKY_TOP = '7.75rem'

const articleSidebarClass =
  'lg:sticky lg:z-10 lg:self-start lg:max-h-[calc(100dvh-var(--article-sticky-top)-2rem)] lg:overflow-y-auto lg:overscroll-y-contain'

/* ─── helpers ─── */

const GRADIENTS = [
  'from-[#4B0082] to-[#F84949]',
  'from-[#FF9A42] to-[#F84949]',
  'from-[#79E69C] to-[#4B0082]',
  'from-[#2A0049] to-[#FF9A42]',
  'from-[#F84949] to-[#2A0049]',
  'from-[#FF9A42] to-[#79E69C]',
]
function pickGradient(seed: string | number) {
  const s = String(seed)
  const h = s.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  return GRADIENTS[Math.abs(h) % GRADIENTS.length]!
}

function fmtDate(iso?: string | null) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('pl-PL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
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
  postSidebarCta?: SiteSetting['postSidebarCta']
}

export const FuzzArticleClient: React.FC<Props> = ({ post, body, relatedPosts, postSidebarCta }) => {
  const { setHeaderTheme } = useHeaderTheme()
  useEffect(() => {
    setHeaderTheme('dark')
  }, [setHeaderTheme])

  const { title, heroImage, creditNote, populatedAuthors, publishedAt, lead } = post
  const category = getPrimaryCategory(post)
  const cat = category?.title ?? ''
  const gradient = pickGradient(post.id)
  const author = populatedAuthors?.[0]
  const authorName = author?.name ?? 'Redakcja'
  const readingMinutes = getReadingTimeMinutes(post.content)
  const displayLead = lead || post.description || null

  return (
    <>
      {/* ── HERO ─────────────────────────────────────────────── */}
      <section
        className="relative overflow-hidden border-b border-white/[0.08]"
        style={{
          background:
            'radial-gradient(80% 60% at 30% 20%,rgba(75,0,130,.55) 0%,transparent 60%),radial-gradient(60% 50% at 90% 80%,rgba(248,73,73,.25) 0%,transparent 60%),#1B1B19',
          padding: '48px 0 0',
          paddingTop: 'calc(96px + 48px)',
        }}
      >
        <div className="max-w-[980px] mx-auto px-6 md:px-8">
          {/* breadcrumbs */}
          <nav className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#E8E2D6]/50 mb-6">
            <Link href="/" className="hover:text-[#FF9A42] transition-colors">
              Fuzzler
            </Link>
            <span className="text-[#FF9A42]">/</span>
            <Link href="/posts" className="hover:text-[#FF9A42] transition-colors">
              FuzzNews
            </Link>
            <span className="text-[#FF9A42]">/</span>
            <span className="text-[#E8E2D6]/70 truncate max-w-[20ch]">
              <HighlightedText>{title}</HighlightedText>
            </span>
          </nav>

          {/* category badge */}
          <span className="inline-flex items-center gap-2 mb-5 flex-wrap">
            {category ? (
              <CategoryBadge category={category} variant="pill" />
            ) : (
              <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#FF9A42]/15 text-[#FF9A42] font-mono text-[12px] tracking-[0.2em] uppercase">
                // newsy
              </span>
            )}
            <span className="font-mono text-[12px] tracking-[0.2em] text-[#E8E2D6]/50 uppercase">
              · {fmtDate(publishedAt)} · {formatReadingTimePl(readingMinutes)}
            </span>
          </span>

          {/* title */}
          <h1
            className="font-rajdhani font-bold uppercase leading-[1] tracking-tight text-white mb-5"
            style={{ fontSize: 'clamp(36px,5.6vw,72px)' }}
          >
            <HighlightedText>{title}</HighlightedText>
          </h1>

          {/* lede */}
          {displayLead && (
            <p className="text-[#E8E2D6]/70 text-xl leading-relaxed max-w-[62ch] mb-7">
              <HighlightedText>{displayLead}</HighlightedText>
            </p>
          )}

          {/* byline */}
          <div className="flex flex-wrap items-center gap-4 py-5 border-t border-b border-white/[0.08] mb-8">
            <div className="flex items-center gap-3.5">
              {/* avatar */}
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#FF9A42] to-[#F84949] grid place-items-center font-bold text-[#2D2D2A] text-lg shrink-0">
                {authorInitial(authorName)}
              </div>
              <div>
                <div className="font-bold uppercase tracking-[0.04em] text-white">{authorName}</div>
                <div className="font-mono text-[11px] tracking-[0.16em] text-[#E8E2D6]/50 uppercase">
                  Redakcja · {fmtDate(publishedAt)}
                </div>
              </div>
            </div>
          </div>

          <PostHeroImage
            heroImage={heroImage}
            gradient={gradient}
            priority
            size="100vw"
            className="rounded-t-3xl"
          >
            {creditNote?.trim() && (
              <span className="absolute bottom-4 left-4 z-10 font-mono text-[11px] tracking-[0.16em] text-white/70 uppercase max-w-[min(90%,48ch)]">
                // <HighlightedText>{creditNote.trim()}</HighlightedText>
              </span>
            )}
          </PostHeroImage>
        </div>
      </section>

      {/* ── 3-COLUMN LAYOUT ──────────────────────────────────── */}
      <div
        className="fuzz-layout-grid max-w-[1180px] mx-auto px-6 md:px-8 py-12 min-w-0 items-start"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 240px) minmax(0, 1fr) minmax(0, 240px)',
          gap: '32px',
          ['--article-sticky-top' as string]: ARTICLE_STICKY_TOP,
        }}
      >
        {/* TOC — hidden on mobile, sticky on desktop */}
        <TocSidebar post={post} />

        <article className="fuzz-article-body min-w-0">
          {body}
        </article>

        {/* Meta sidebar */}
        <MetaSidebar post={post} postSidebarCta={postSidebarCta} />
      </div>

      {/* ── RELATED POSTS ────────────────────────────────────── */}
      {relatedPosts.length > 0 && (
        <section className="border-t border-white/[0.08] bg-[#1B1B19] py-20 px-6 md:px-8">
          <div className="max-w-[1180px] mx-auto">
            <div className="flex items-end justify-between gap-4 mb-7">
              <h2 className="font-rajdhani font-bold text-4xl uppercase leading-none">
                Powiązane z tym postem
              </h2>
              <Link
                href="/posts"
                className="font-mono text-[12px] tracking-[0.18em] uppercase text-[#FF9A42] hover:underline shrink-0"
              >
                Wszystkie FuzzNews ↗
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {relatedPosts.map((p) => (
                <RelatedCard key={p.id} post={p} />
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
      className={['hidden lg:block', articleSidebarClass, 'top-[var(--article-sticky-top)]'].join(
        ' ',
      )}
      style={{
        fontFamily: "'JetBrains Mono',monospace",
        fontSize: '12px',
      }}
    >
      <div className="text-[11px] tracking-[0.2em] text-[#E8E2D6]/50 uppercase mb-3">
        // w tym wpisie
      </div>
      <TocList activeId={activeId} />

      {/* Back link */}
      <div className="mt-8 pt-6 border-t border-white/[0.08]">
        <Link
          href="/posts"
          className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#E8E2D6]/40 hover:text-[#FF9A42] transition-colors flex items-center gap-2"
        >
          ← Wszystkie FuzzNews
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
              'flex gap-2.5 items-start py-1.5 pl-3 border-l-2 leading-snug transition-all duration-200',
              activeId === id
                ? 'text-[#FF9A42] border-[#FF9A42]'
                : 'text-[#E8E2D6]/50 border-transparent hover:text-white hover:border-[#E8E2D6]/30',
            ].join(' ')}
          >
            <span className="text-[#FF9A42] font-bold shrink-0 tabular-nums">
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="line-clamp-2">{text}</span>
          </a>
        </li>
      ))}
    </ol>
  )
}

/* ═══════════════════════════════════ POST SIDEBAR CTA ═══════════════════════ */

const defaultPostSidebarCtaLink = {
  type: 'custom' as const,
  url: '/#zapis',
  label: 'Zapisz się',
}

const PostSidebarCtaCard: React.FC<{
  cta?: SiteSetting['postSidebarCta']
}> = ({ cta }) => {
  const eyebrow = cta?.eyebrow?.trim() || '// chcesz przyjechać?'
  const description = cta?.description?.trim() || 'Nie zwlekaj! Rejestracja trwa.'
  const link = cta?.link ?? defaultPostSidebarCtaLink

  return (
    <div
      className="w-full min-w-0 max-w-full rounded-2xl p-5 border"
      style={{
        background: 'linear-gradient(180deg,rgba(255,154,66,.18),rgba(255,154,66,.04))',
        borderColor: 'rgba(255,154,66,.4)',
      }}
    >
      <div className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#FF9A42] mb-2">
        {eyebrow}
      </div>
      {description && (
        <p className="text-[14px] text-[#E8E2D6]/60 mb-4 leading-snug">{description}</p>
      )}
      <ActionButton link={link} size="sm" className="w-full justify-center" />
    </div>
  )
}

/* ═══════════════════════════════════ META SIDEBAR ═══════════════════════════ */

const MetaSidebar: React.FC<{
  post: Post
  postSidebarCta?: SiteSetting['postSidebarCta']
}> = ({ post, postSidebarCta }) => {
  const { publishedAt, populatedAuthors } = post
  const category = getPrimaryCategory(post)
  const cat = category?.title ?? ''
  const authorName = populatedAuthors?.[0]?.name ?? 'Redakcja'
  const readingMinutes = getReadingTimeMinutes(post.content)

  const facts: { label: string; value: string }[] = [
    { label: 'Data', value: fmtDate(publishedAt) || '—' },
    { label: 'Autor', value: authorName },
    { label: 'Czas', value: formatReadingTimeShortPl(readingMinutes) },
    { label: 'Kategoria', value: cat || '—' },
  ]

  return (
    <aside
      className={[
        'hidden lg:flex w-full min-w-0 max-w-full flex-col gap-4',
        articleSidebarClass,
        'top-[var(--article-sticky-top)]',
      ].join(' ')}
    >
      {/* Facts card */}
      <div className="w-full min-w-0 max-w-full bg-[#2D2D2A] border border-white/[0.1] rounded-2xl p-5">
        <div className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#E8E2D6]/50 mb-3">
          // fakty
        </div>
        <dl className="flex flex-col">
          {facts.map(({ label, value }, index) => (
            <div
              key={label}
              className={[
                'grid grid-cols-[minmax(4.5rem,auto)_minmax(0,1fr)] gap-x-3 gap-y-0.5 py-2.5 text-sm',
                index < facts.length - 1 ? 'border-b border-dashed border-white/[0.08]' : '',
              ].join(' ')}
            >
              <dt className="font-mono text-[12px] tracking-[0.14em] uppercase text-[#E8E2D6]/50 shrink-0">
                {label}
              </dt>
              <dd className="min-w-0 font-bold uppercase tracking-[0.04em] text-white text-right leading-snug break-words">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {postSidebarCta?.enabled !== false && (
        <PostSidebarCtaCard cta={postSidebarCta} />
      )}
    </aside>
  )
}

/* ═══════════════════════════════════ RELATED CARD ═══════════════════════════ */

const RelatedCard: React.FC<{ post: Post }> = ({ post }) => {
  const { slug, title, publishedAt, heroImage } = post
  const category = getPrimaryCategory(post)
  const gradient = pickGradient(post.id)
  const excerpt = post.description || post.meta?.description || null

  return (
    <Link
      href={`/posts/${slug}`}
      className="group flex w-full flex-col rounded-[20px] overflow-hidden border border-white/[0.08] bg-[#2D2D2A] transition-all duration-300 hover:-translate-y-1 hover:border-[#FF9A42]/40"
    >
      <PostHeroImage
        heroImage={heroImage}
        gradient={gradient}
        size="(max-width: 767px) 100vw, (max-width: 1099px) 50vw, 400px"
      >
        {category && (
          <CategoryBadge
            category={category}
            className="absolute top-3 left-3 text-[10px] px-2.5 py-1 rounded-md"
          />
        )}
      </PostHeroImage>

      <div className="flex w-full min-w-0 flex-col flex-1 p-5">
        <span className="font-mono text-[11px] tracking-[0.18em] text-[#FF9A42] uppercase mb-2">
          {'// '}
          {category?.title || 'newsy'}
        </span>
        <h3 className="font-rajdhani font-bold text-[20px] leading-[1.15] uppercase tracking-tight mb-2 group-hover:text-[#FF9A42] transition-colors w-full">
          <HighlightedText>{title}</HighlightedText>
        </h3>
        {excerpt && (
          <p className="w-full min-w-0 text-[#E8E2D6]/60 text-[14px] line-clamp-2 flex-1">
            <HighlightedText as="span" className="block w-full">
              {excerpt}
            </HighlightedText>
          </p>
        )}
        <div className="mt-4 flex justify-between font-mono text-[11px] tracking-widest uppercase text-[#E8E2D6]/40">
          <span>{fmtDate(publishedAt)}</span>
          <span className="text-[#FF9A42]">↗</span>
        </div>
      </div>
    </Link>
  )
}
