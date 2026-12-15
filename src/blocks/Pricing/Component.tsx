import React from 'react'
import type { PricingBlock as PricingBlockProps } from '@/payload-types'
import { SectionHeader } from '@/components/SectionHeader'
import { HighlightedText } from '@/components/HighlightedText'
import { cn } from '@/utilities/ui'
import { Check, ChevronDown, Minus } from 'lucide-react'
import { Media } from '@/components/Media'
import { ActionButton } from '@/components/ActionButton'
import { Sticker } from '@/components/ui/sticker'
import { getServerDictionary } from '@/i18n/server'

const splitPrice = (price: string) => {
  const [amount, ...rest] = price.trim().split(' ')
  return { amount, unit: rest.join(' ') }
}

export const PricingBlockComponent: React.FC<PricingBlockProps> = (props) => {
  const t = getServerDictionary().pricing
  const {
    tagline,
    title,
    description,
    plans,
    rows,
    hotelCard,
    packageType,
    packageCard,
    packageMedia,
    link,
    anchor,
  } = props

  const numPlans = plans?.length || 0
  const gridStyle = {
    '--pricing-cols': `minmax(7.5rem, 1.35fr) repeat(${numPlans}, minmax(0, 1fr))`,
    '--pricing-md-cols': `1.5fr repeat(${numPlans}, minmax(0, 1fr))`,
  } as React.CSSProperties
  const gridClass =
    'grid [grid-template-columns:var(--pricing-cols)] md:[grid-template-columns:var(--pricing-md-cols)]'

  const hasHotel = Boolean(hotelCard?.title || hotelCard?.price)

  return (
    <section
      id={anchor || undefined}
      style={{ background: 'var(--glow-strong-bg)' }}
    >
      <div className="container py-24">
      <SectionHeader tagline={tagline} title={title} description={description} />

      {/* Comparison table — rows and columns, no card around it */}
      {numPlans > 0 && (
        <div role="table" aria-label={title} className="fz-sheet min-w-0">
          <div role="row" className={cn(gridClass, 'border-b border-veil/15 pb-6')} style={gridStyle}>
            <div role="columnheader" className="meta self-end pr-3">
              Co dostajesz
            </div>
            {plans?.map((plan, i) => {
              const { amount, unit } = splitPrice(plan.price)
              return (
                <div role="columnheader" key={i} className="min-w-0 px-2 text-center">
                  <p className={cn('eyebrow', !plan.badge && 'text-cream-dim')}>
                    <HighlightedText>{plan.name}</HighlightedText>
                  </p>
                  <p className="mt-2 font-rajdhani text-3xl font-bold leading-none text-cream md:text-5xl">
                    {amount}
                    {unit && (
                      <span className="ml-1 text-base font-semibold text-cream-dim md:text-2xl">{unit}</span>
                    )}
                  </p>
                  {plan.badge && (
                    <Sticker color="green" rotate={-4} className="mt-3">
                      <HighlightedText>{plan.badge}</HighlightedText>
                    </Sticker>
                  )}
                </div>
              )
            })}
          </div>

          <div className="divide-y divide-veil/10">
            {rows?.map((row, i) => (
              <div role="row" key={i} className={cn(gridClass, 'items-start py-4')} style={gridStyle}>
                <div role="rowheader" className="min-w-0 pr-3">
                  {row.description ? (
                    // Description as a native disclosure: no JS, keyboard accessible.
                    <details className="group/desc">
                      <summary className="flex cursor-pointer list-none items-center gap-2 font-rajdhani text-base font-bold uppercase tracking-wide text-cream transition-colors hover:text-orange md:text-lg [&::-webkit-details-marker]:hidden">
                        <HighlightedText>{row.name}</HighlightedText>
                        <ChevronDown
                          aria-hidden
                          className="size-4 shrink-0 text-orange transition-transform duration-200 group-open/desc:rotate-180"
                        />
                      </summary>
                      <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-cream-dim">
                        <HighlightedText>{row.description}</HighlightedText>
                      </p>
                    </details>
                  ) : (
                    <p className="font-rajdhani text-base font-bold uppercase tracking-wide text-cream md:text-lg">
                      <HighlightedText>{row.name}</HighlightedText>
                    </p>
                  )}
                </div>
                {plans?.map((_, planIndex) => {
                  const isChecked = row.checks?.[planIndex]?.checked
                  return (
                    <div role="cell" key={planIndex} className="flex justify-center px-2 pt-0.5 md:pt-1">
                      {isChecked ? (
                        <Check aria-label={t.included} className="size-5 text-orange" strokeWidth={2.5} />
                      ) : (
                        <Minus aria-label={t.notIncluded} className="size-5 text-cream-dim/30" />
                      )}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Accommodation + package — two plain columns under one hairline */}
      <div className="fz-pricing-more mt-20 grid gap-12 border-t border-veil/15 pt-12 lg:grid-cols-2 lg:gap-16">
        {hasHotel && (
          <div className="fz-sheet">
            {hotelCard?.image && (
              <div className="fz-photo relative mb-8 aspect-[16/10] overflow-hidden rounded-2xl bg-graphite">
                <Media
                  resource={hotelCard.image}
                  mediaSize="medium"
                  size="(max-width: 1023px) 100vw, 600px"
                  fill
                  imgClassName="object-cover"
                />
              </div>
            )}
            <h3 className="h-item text-3xl">
              <HighlightedText>{hotelCard?.title}</HighlightedText>
            </h3>
            {hotelCard?.address && (
              <p className="meta mt-2">
                <HighlightedText>{hotelCard.address}</HighlightedText>
              </p>
            )}
            {hotelCard?.price && (
              <p className="mt-6 font-rajdhani text-4xl font-bold text-orange">
                {hotelCard.price}
                {hotelCard.priceSuffix && (
                  <span className="ml-2 text-base font-semibold text-cream-dim">
                    <HighlightedText>{hotelCard.priceSuffix}</HighlightedText>
                  </span>
                )}
              </p>
            )}
            {hotelCard?.details && hotelCard.details.length > 0 && (
              <ul className="mt-6 divide-y divide-veil/10 border-t border-veil/10 text-cream-dim">
                {hotelCard.details.map((detail, i) => (
                  <li key={i} className="py-3 leading-snug">
                    <HighlightedText>{detail.text}</HighlightedText>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className={cn('flex flex-col', packageType !== 'media' && 'fz-sheet')}>
          {packageType === 'media' && packageMedia ? (
            <div className="fz-photo relative aspect-[16/10] overflow-hidden rounded-2xl bg-graphite">
              <Media
                resource={packageMedia}
                mediaSize="medium"
                size="(max-width: 1023px) 100vw, 600px"
                fill
                imgClassName="object-cover"
              />
            </div>
          ) : (
            (packageCard?.title || packageCard?.description) && (
              <div>
                <h3 className="h-item text-3xl">
                  <HighlightedText>{packageCard?.title}</HighlightedText>
                </h3>
                {packageCard?.description && (
                  <p className="mt-4 max-w-md text-lg leading-relaxed text-cream-dim">
                    <HighlightedText>{packageCard.description}</HighlightedText>
                  </p>
                )}
              </div>
            )
          )}

          {link && (
            <div className="mt-8">
              <ActionButton link={link} size="lg" />
            </div>
          )}
        </div>
      </div>
      </div>
    </section>
  )
}
