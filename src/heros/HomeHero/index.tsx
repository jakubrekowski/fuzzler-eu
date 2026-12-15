import React from 'react'
import { cn } from '@/utilities/ui'
import Link from 'next/link'
import { Sticker } from '@/components/ui/sticker'
import { buttonVariants } from '@/components/ui/button'
import { StatItem } from '@/components/ui/stat-item'
import type { Page } from '@/payload-types'
import { ActionButton } from '@/components/ActionButton'
import RichText from '@/components/RichText'
import { Media } from '@/components/Media'
import { HighlightedText } from '@/components/HighlightedText'
import { FuzzlerWordmark } from '@/components/FuzzlerWordmark'
import { ThemeDecor } from '@/themes/decor'
import { routes } from '@/i18n/paths'
import { getRequestLocale, getServerDictionary } from '@/i18n/server'

export const HomeHero: React.FC<Page['hero']> = (props) => {
  const { eyebrow, titleType, homeTitle, titleMedia, richText, meta, links, stats, homeArt } = props

  const locale = getRequestLocale()
  // Placeholder content until the hero is filled in the CMS.
  const t = getServerDictionary().homeHero

  const displayTitle = homeTitle || 'FUZZLER'

  const displayEyebrow = eyebrow || t.eyebrow

  const displayMeta = meta || [t.meta.dates, t.meta.venue, t.meta.place].map((label) => ({ label }))

  const displayStats = stats || [
    { label: t.stats.days, value: '3' },
    { label: t.stats.panels, value: '12' },
    { label: t.stats.attendees, value: '120' },
  ]

  const displayTags = homeArt?.tags || [
    { label: t.tags.edition, color: 'green', rotation: -6 },
    { label: t.tags.venue, color: 'orange', rotation: 5 },
    { label: t.tags.duration, color: 'white', rotation: -3 },
  ]

  return (
    <section className="fz-home isolate relative overflow-hidden bg-graphite-dark border-b border-veil/10 font-rajdhani text-cream selection:bg-orange/30">
        <ThemeDecor slot="hero" ground />
      <div className="container relative grid min-w-0 lg:grid-cols-[1.15fr_1fr] gap-12 items-center pt-[calc(var(--header-h)+2.5rem)] pb-16 lg:pt-40 lg:pb-24">
        <div className="fz-rise flex min-w-0 max-w-full flex-col">
          <div className="min-w-0 max-w-full">
            {titleType === 'media' && titleMedia ? (
              <h1 className="w-full max-w-[min(100%,18rem)] sm:max-w-[min(100%,22rem)] lg:max-w-[400px]">
                <span className="sr-only">{displayTitle}</span>
                <Media
                  resource={titleMedia}
                  mediaSize="medium"
                  priority
                  size="(max-width: 1023px) 80vw, 400px"
                  htmlElement={null}
                  pictureClassName="block w-full max-w-full"
                  imgClassName="fz-logo-ink h-auto w-full max-w-full object-contain object-left"
                />
              </h1>
            ) : (
              <h1 className="w-full min-w-0 max-w-full text-[clamp(3rem,15vw,6.875rem)] font-bold leading-[0.85] tracking-tight uppercase">
                {displayTitle.trim().toUpperCase() === 'FUZZLER' ? (
                  <FuzzlerWordmark className="w-full max-w-[min(100%,640px)] text-cream" />
                ) : (
                  <HighlightedText>{displayTitle}</HighlightedText>
                )}
              </h1>
            )}
          </div>

          {/* What it is — sits under the wordmark as its subtitle */}
          <p className="mt-5 font-rajdhani text-lg font-bold uppercase tracking-[0.14em] text-orange sm:text-xl">
            <HighlightedText>{displayEyebrow}</HighlightedText>
          </p>

          <div className="mt-6 text-[22px] text-cream-dim max-w-[520px] leading-relaxed">
            {richText ? (
              <RichText data={richText} enableGutter={false} className="prose-invert" />
            ) : (
              t.intro
            )}
          </div>

          {/* Date / place — separated by hairlines, no bullet decorations */}
          <ul className="mt-8 flex flex-col gap-1.5 text-[15px] text-cream uppercase tracking-[0.1em] font-semibold sm:flex-row sm:flex-wrap sm:gap-y-2">
            {displayMeta.map((item, i) => (
              <li
                key={i}
                className="sm:pr-5 sm:mr-5 sm:border-r sm:border-veil/15 sm:last:border-r-0 sm:last:mr-0 sm:last:pr-0"
              >
                <HighlightedText>{item.label}</HighlightedText>
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-wrap gap-3">
            {Array.isArray(links) && links.length > 0 ? (
              links.map(({ link }, i) => <ActionButton key={i} link={link} size="lg" />)
            ) : (
              <>
                <Link href={`${routes.home(locale)}#cennik`} className={buttonVariants({ size: 'lg' })}>
                  {t.signUp}
                </Link>
                <Link
                  href={`${routes.home(locale)}#program`}
                  className={buttonVariants({ variant: 'outline', size: 'lg' })}
                >
                  {t.seeProgram}
                </Link>
              </>
            )}
          </div>

          {/* An empty stats list (all removed in the admin) hides the row with its divider. */}
          {displayStats.length > 0 && (
            <dl className="mt-14 flex flex-wrap gap-x-10 gap-y-6 border-t border-veil/10 pt-8">
              {displayStats.map((stat, i) => (
                <StatItem
                  key={i}
                  label={stat.label}
                  value={stat.value}
                  suffix={stat.suffix || undefined}
                />
              ))}
            </dl>
          )}
        </div>

        {/* Hero art — brand gradient frame, mascot and the tilted sticker labels */}
        <div className="relative mx-auto aspect-square w-full min-w-0 max-w-[min(100%,600px)] lg:ml-auto max-lg:overflow-x-clip">
          <div className="fz-art-in absolute inset-0 grid place-items-center">
            <div aria-hidden="true" className="fz-art-halo absolute inset-[12%] rounded-full" />
            <div
              className="fz-art-frame absolute inset-[6%] rounded-[32px] overflow-hidden"
              style={{
                background: 'var(--hero-art-bg)',
                boxShadow:
                  'inset 0 0 0 1px rgba(255,255,255,0.08), 0 40px 80px -30px var(--hero-art-shadow)',
              }}
            >
              <div
                className="absolute inset-0 opacity-20 mix-blend-multiply"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(45deg, transparent 0 18px, rgba(0,0,0,0.5) 18px 19px), radial-gradient(60% 50% at 50% 30%, transparent 0%, rgba(0,0,0,0.8) 100%)',
                }}
              />
            </div>

            {homeArt?.image && (
              <div className="fz-float relative z-10 mx-auto w-[78%] min-w-0 max-w-full">
                <Media
                  resource={homeArt.image}
                  mediaSize="large"
                  priority
                  size="(max-width: 1023px) 78vw, 550px"
                  htmlElement={null}
                  imgClassName="relative z-10 h-auto w-full max-w-full object-contain drop-shadow-[0_30px_50px_rgba(0,0,0,0.55)] transition-transform duration-300 hover:scale-[1.02] block"
                />
              </div>
            )}

            {/* Sticker labels — deliberately tilted, the playful accent of the page */}
            {displayTags.map((tag, i) => {
              const cornerPosition =
                i === 0
                  ? 'top-[8%] left-2 lg:left-[-2%]'
                  : i === 1
                    ? 'bottom-[12%] right-2 lg:bottom-[14%] lg:right-[-4%]'
                    : 'bottom-2 left-[10%] lg:bottom-[-2%] lg:left-[18%]'
              return (
                <Sticker
                  key={i}
                  color={(tag.color as 'green' | 'orange' | 'white') || 'white'}
                  rotate={tag.rotation ?? 0}
                  className={cn(
                    'absolute z-20 max-w-[min(100vw-3rem,20rem)] px-4 py-2.5 text-center text-sm shadow-[0_6px_0_0_rgba(0,0,0,0.25)] sm:max-w-none',
                    cornerPosition,
                  )}
                >
                  <HighlightedText>{tag.label}</HighlightedText>
                </Sticker>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
