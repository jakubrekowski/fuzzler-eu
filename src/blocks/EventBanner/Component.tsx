"use client"

import React, { useEffect, useState } from 'react'

import type { EventBannerBlock as EventBannerBlockProps } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { HighlightedText } from '@/components/HighlightedText'
import { Sticker } from '@/components/ui/sticker'
import { cn } from '@/utilities/ui'
import { getPublicApiUrl } from '@/utilities/publicApi'
import { useDictionary } from '@/i18n/client'

interface Capacity {
  totalCapacity: number
  blockedUnoccupiedCapacity: number
  availableUnoccupiedCapacity: number
}

interface HotelAvailabilityResponse {
  overall: Capacity
  hotels: Array<{ id: string; availability: Capacity }>
}

function sumCapacity(capacities: Capacity[]): Capacity {
  return capacities.reduce(
    (sum, capacity) => ({
      totalCapacity: sum.totalCapacity + capacity.totalCapacity,
      blockedUnoccupiedCapacity: sum.blockedUnoccupiedCapacity + capacity.blockedUnoccupiedCapacity,
      availableUnoccupiedCapacity: sum.availableUnoccupiedCapacity + capacity.availableUnoccupiedCapacity,
    }),
    { totalCapacity: 0, blockedUnoccupiedCapacity: 0, availableUnoccupiedCapacity: 0 },
  )
}

export const EventBannerBlockComponent: React.FC<EventBannerBlockProps> = ({
  metaLine,
  heading,
  showCapacity,
  capacityLimit,
  spotsRemaining,
  capacitySource,
  capacityApiProtocol,
  capacityApiDomain,
  capacityScope,
  selectedHotelIds,
  button,
}) => {
  const t = useDictionary().eventBanner
  const [apiCapacity, setApiCapacity] = useState<Capacity | null>(null)
  const [capacityError, setCapacityError] = useState<string | null>(null)
  const usesApiCapacity = showCapacity && capacitySource === 'api'

  useEffect(() => {
    if (!usesApiCapacity) {
      setApiCapacity(null)
      setCapacityError(null)
      return
    }

    let endpoint: string
    try {
      endpoint = getPublicApiUrl(capacityApiProtocol, capacityApiDomain, '/api/public/v1/hotels/availability')
    } catch (error) {
      setApiCapacity(null)
      setCapacityError(error instanceof Error ? error.message : t.apiSetupError)
      return
    }

    const controller = new AbortController()
    setApiCapacity(null)
    setCapacityError(null)
    fetch(endpoint, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(t.fetchErrorStatus(res.status))
        return res.json() as Promise<HotelAvailabilityResponse>
      })
      .then((data) => {
        if (!data.overall || !Array.isArray(data.hotels)) {
          throw new Error(t.invalidFormat)
        }

        if (capacityScope === 'selectedHotels') {
          const ids = new Set(
            (selectedHotelIds ?? '')
              .split(',')
              .map((id) => id.trim())
              .filter(Boolean),
          )
          const hotels = data.hotels.filter((hotel) => ids.has(hotel.id))
          if (ids.size === 0) throw new Error(t.noHotelsSelected)
          if (hotels.length !== ids.size) throw new Error(t.hotelNotFound)
          setApiCapacity(sumCapacity(hotels.map((hotel) => hotel.availability)))
        } else {
          setApiCapacity(data.overall)
        }
      })
      .catch((error: unknown) => {
        if (typeof error === 'object' && error && 'name' in error && error.name === 'AbortError') return
        setApiCapacity(null)
        setCapacityError(error instanceof Error ? error.message : t.fetchError)
      })

    return () => controller.abort()
  }, [usesApiCapacity, capacityApiProtocol, capacityApiDomain, capacityScope, selectedHotelIds, t])

  const displayedCapacity = usesApiCapacity
    ? apiCapacity && {
        limit: apiCapacity.totalCapacity,
        remaining: apiCapacity.availableUnoccupiedCapacity + apiCapacity.blockedUnoccupiedCapacity,
      }
    : capacityLimit != null && spotsRemaining != null && { limit: capacityLimit, remaining: spotsRemaining }

  const capacityVisible = showCapacity && displayedCapacity

  const capacityText = 'text-[15px] font-semibold uppercase tracking-[0.1em] text-panel-ink/80'

  return (
    // Full-bleed brand band: the theme's --panel-bg is the section's background, not a card.
    <section
      className="relative w-full overflow-hidden"
      style={{ background: 'var(--panel-bg)' }}
    >
      <div className="container flex flex-col gap-8 py-16 md:py-20 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex min-w-0 flex-col gap-3">
          {metaLine && (
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-panel-ink/70">
              <HighlightedText>{metaLine}</HighlightedText>
            </p>
          )}

          {heading && (
            <h2 className="font-rajdhani text-3xl font-bold uppercase leading-[1.05] tracking-tight text-panel-ink sm:text-4xl md:text-[2.75rem]">
              <HighlightedText highlightClassName="text-indigo">{heading}</HighlightedText>
            </h2>
          )}

          {capacityVisible && (
            <p className={cn(capacityText, 'mt-1 flex flex-wrap items-center gap-3')}>
              <span>{t.capacityLimit(displayedCapacity.limit)}</span>
              <Sticker color="graphite" rotate={-3}>
                {t.remaining(displayedCapacity.remaining)}
              </Sticker>
            </p>
          )}
          {showCapacity && usesApiCapacity && !displayedCapacity && !capacityError && (
            <p className={capacityText}>{t.loading}</p>
          )}
          {showCapacity && capacityError && <p className={capacityText}>{capacityError}</p>}
        </div>

        {button?.label && (
          <div className="relative flex-shrink-0">
            {(() => {
              const { label, appearance, ...linkProps } = button
              return (
                <CMSLink
                  {...linkProps}
                  appearance={appearance === 'disabled' ? 'disabled' : 'secondary'}
                  size="lg"
                  label={label}
                />
              )
            })()}
          </div>
        )}
      </div>
    </section>
  )
}
