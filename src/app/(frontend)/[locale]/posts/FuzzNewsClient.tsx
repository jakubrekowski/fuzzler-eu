'use client'

import React, { useState, useMemo, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import type { PostsFeed } from '@/utilities/getPostsFeed'
import { useHeaderTheme } from '@/providers/HeaderTheme'
import { HighlightedText } from '@/components/HighlightedText'
import { POST_GRID_CLASS, PostTeaser } from '@/components/PostTeaser'
import { cn } from '@/utilities/ui'
import { useDictionary, useLocale } from '@/i18n/client'
import { formatDate } from '@/i18n/format'
import { routes } from '@/i18n/paths'
import { ThemeDecor } from '@/themes/decor'

export const FuzzNewsClient: React.FC<PostsFeed> = ({
  lead,
  posts,
  categories,
  archivedSeasons,
  totalDocs,
  totalPages,
  page: currentPage,
}) => {
  const { setHeaderTheme } = useHeaderTheme()
  const locale = useLocale()
  const t = useDictionary()

  useEffect(() => {
    setHeaderTheme('dark')
  }, [setHeaderTheme])

  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<'newest' | 'title'>('newest')
  const router = useRouter()

  const isFiltering = Boolean(activeCategory || search.trim())
  // The lead is featured on page 1 only; filters search it together with the list.
  const pageLead = currentPage === 1 ? lead : null
  const showFeatured = Boolean(pageLead) && !isFiltering

  const filtered = useMemo(() => {
    let list = isFiltering && pageLead ? [pageLead, ...posts] : [...posts]

    if (activeCategory) {
      list = list.filter((p) =>
        p.categories?.some((c) => typeof c === 'object' && c.title === activeCategory),
      )
    }

    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.meta?.description?.toLowerCase().includes(q),
      )
    }

    if (sortKey === 'title') {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title, locale))
    }

    return list
  }, [posts, pageLead, isFiltering, activeCategory, search, sortKey, locale])

  return (
    <>
      {/* ── PAGE HERO — brand gradient ground, big two-tone title ── */}
      <section
        className="isolate bg-brand-glow relative overflow-hidden border-b border-veil/10 pt-[calc(var(--header-h)+4rem)] pb-16"
      >
        <ThemeDecor slot="hero" />
        <div className="container">
          <nav className="meta mb-6 flex items-center gap-2" aria-label={t.common.breadcrumbs}>
            <Link href={routes.home(locale)} className="transition-colors hover:text-orange">
              Fuzzler
            </Link>
            <span aria-hidden>/</span>
            <span className="text-cream">{t.common.news}</span>
          </nav>

          <div className="grid grid-cols-1 items-end gap-8 md:grid-cols-[1.4fr_1fr]">
            <h1 className="font-rajdhani text-[clamp(72px,11vw,148px)] font-bold uppercase leading-[0.86] tracking-tight">
              Fuzz
              <br />
              <span className="text-orange">News</span>
            </h1>
            <div>
              <p className="max-w-[42ch] text-lg leading-relaxed text-cream-dim">
                {t.meta.postsDescription}
              </p>
              <ul className="meta mt-5 flex flex-wrap gap-y-1">
                <li className="mr-4 border-r border-veil/15 pr-4">{t.posts.count(totalDocs)}</li>
                <li>
                  {t.newsList.updated}{' '}
                  {formatDate(locale, new Date(), { day: '2-digit', month: '2-digit', year: 'numeric' })}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── FILTER BAR — solid, no frosted glass ── */}
      <div className="sticky top-[var(--header-h,64px)] z-20 border-b border-veil/10 bg-graphite-dark">
        <div className="container flex items-center justify-between gap-4 py-3 sm:py-4">
          <div className="-mx-7 flex min-w-0 gap-2 overflow-x-auto px-7 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
            <FilterChip
              label={t.newsList.all}
              count={totalDocs}
              active={activeCategory === null}
              onClick={() => setActiveCategory(null)}
            />
            {categories.map((cat) => (
              <FilterChip
                key={cat.id}
                label={cat.title}
                active={activeCategory === cat.title}
                onClick={() => setActiveCategory(activeCategory === cat.title ? null : cat.title)}
              />
            ))}
          </div>

          <label className="hidden items-center gap-2 rounded-full border border-veil/15 px-4 py-2.5 text-cream-dim transition-colors focus-within:border-orange sm:flex">
            <Search aria-hidden className="size-4 shrink-0" />
            <span className="sr-only">{t.newsList.searchPosts}</span>
            <input
              type="search"
              placeholder={t.newsList.searchPosts}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-48 border-0 bg-transparent text-[15px] text-cream outline-none placeholder:text-cream-dim/50"
            />
          </label>
        </div>
      </div>

      <div className="container py-14 md:py-20">
        {/* ── FEATURED: the newest post alone, desktop only (phones get a plain list) ── */}
        {showFeatured && pageLead && (
          <section aria-label={t.newsList.latest} className="mb-24 hidden lg:block">
            <PostTeaser post={pageLead} variant="lead" locale={locale} />
          </section>
        )}

        {/* ── GRID HEADER ── */}
        <div
          className={cn(
            'mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end',
            // Only the featured post exists: nothing to list under it on desktop.
            showFeatured && posts.length === 0 && 'lg:hidden',
          )}
        >
          <h2 className="h-section text-4xl md:text-5xl">
            {t.newsList.allPostsLead} <span className="text-orange">{t.newsList.allPostsAccent}</span>
          </h2>

          <div className="meta flex items-center gap-4">
            <span>{t.newsList.sort}</span>
            {(
              [
                ['newest', t.newsList.sortNewest],
                ['title', t.newsList.sortTitle],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={sortKey === key}
                onClick={() => setSortKey(key)}
                className={cn(
                  'min-h-11 border-b-2 transition-colors',
                  sortKey === key
                    ? 'border-orange text-cream'
                    : 'border-transparent hover:text-cream',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* ── LIST ── */}
        {filtered.length > 0 || (showFeatured && pageLead) ? (
          <div className={POST_GRID_CLASS}>
            {showFeatured && pageLead && (
              <PostTeaser post={pageLead} className="lg:hidden" locale={locale} />
            )}
            {filtered.map((post) => (
              <PostTeaser key={post.id} post={post} locale={locale} />
            ))}
          </div>
        ) : (
          <div className="border-y border-veil/10 py-20 text-center">
            <p className="h-item">{t.newsList.emptyTitle}</p>
            <p className="mt-3 text-cream-dim">{t.newsList.emptyHint}</p>
          </div>
        )}

        {totalPages > 1 && !activeCategory && !search && (
          <FuzzPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onNavigate={(p) => router.push(routes.postsPage(locale, p))}
          />
        )}

        {/* ── ARCHIVE: past seasons, each on its own page ── */}
        {archivedSeasons.length > 0 && (
          <section aria-labelledby="archiwum" className="mt-28">
            <h2 id="archiwum" className="h-section text-4xl md:text-5xl">
              {t.seasons.archive}
            </h2>
            <p className="mt-3 max-w-[48ch] text-cream-dim">{t.newsList.archiveDescription}</p>
            <ul className="mt-10 divide-y divide-veil/10 border-y border-veil/10">
              {archivedSeasons.map((season) => (
                <li key={season.id}>
                  <Link
                    href={routes.seasonArchive(locale, season.slug)}
                    className="group flex min-h-11 flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-6"
                  >
                    <span className="font-rajdhani text-3xl font-bold uppercase tracking-tight text-cream transition-colors group-hover:text-orange md:text-4xl">
                      <HighlightedText>{season.title}</HighlightedText>
                    </span>
                    <span className="meta">
                      {[season.range, t.posts.count(season.count)].filter(Boolean).join(' · ')}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
   FILTER CHIP
══════════════════════════════════════════════════════════════════════════ */

const FilterChip: React.FC<{
  label: string
  count?: number
  active: boolean
  onClick: () => void
}> = ({ label, count, active, onClick }) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={cn(
      'shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-[13px] font-bold uppercase tracking-[0.12em] transition-colors duration-150 active:translate-y-px',
      active
        ? 'border-orange bg-orange text-on-accent'
        : 'border-veil/15 text-cream-dim hover:border-cream/40 hover:text-cream',
    )}
  >
    <HighlightedText>{label}</HighlightedText>
    {count !== undefined && <span className="ml-1.5 opacity-70">{count}</span>}
  </button>
)

/* ═══════════════════════════════════════════════════════════════════════════
   PAGINATION
══════════════════════════════════════════════════════════════════════════ */

const FuzzPagination: React.FC<{
  currentPage: number
  totalPages: number
  onNavigate: (page: number) => void
}> = ({ currentPage, totalPages, onNavigate }) => {
  const t = useDictionary()
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
  const hasPrev = currentPage > 1
  const hasNext = currentPage < totalPages

  return (
    <nav className="flex items-center justify-center gap-2.5 mt-14" aria-label={t.common.pagination}>
      <button
        disabled={!hasPrev}
        onClick={() => hasPrev && onNavigate(currentPage - 1)}
        className={[
          'h-10 px-4 rounded-full border font-bold text-[14px] uppercase tracking-[0.08em] transition-colors duration-150 active:translate-y-px',
          hasPrev
            ? 'border-veil/[0.1] text-cream hover:border-veil/40'
            : 'border-veil/[0.04] text-cream/20 cursor-not-allowed',
        ].join(' ')}
      >
        {t.common.previous}
      </button>

      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onNavigate(p)}
          className={[
            'w-10 h-10 rounded-full border font-bold text-[14px] uppercase tracking-[0.08em] transition-colors duration-150 active:translate-y-px',
            p === currentPage
              ? 'bg-orange text-on-accent border-orange'
              : 'border-veil/[0.1] text-cream-dim/50 hover:text-cream hover:border-veil/40',
          ].join(' ')}
        >
          {p}
        </button>
      ))}

      <button
        disabled={!hasNext}
        onClick={() => hasNext && onNavigate(currentPage + 1)}
        className={[
          'h-10 px-4 rounded-full border font-bold text-[14px] uppercase tracking-[0.08em] transition-colors duration-150 active:translate-y-px',
          hasNext
            ? 'border-veil/[0.1] text-cream hover:border-veil/40'
            : 'border-veil/[0.04] text-cream/20 cursor-not-allowed',
        ].join(' ')}
      >
        {t.common.next}
      </button>
    </nav>
  )
}

