"use client"

import React, { useEffect, useState } from 'react'

import type { EventBannerBlock as EventBannerBlockProps } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { HighlightedText } from '@/components/HighlightedText'
import { Sticker } from '@/components/ui/sticker'
import { cn } from '@/utilities/ui'
import { getPublicApiUrl } from '@/utilities/publicApi'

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
      setCapacityError(error instanceof Error ? error.message : 'Nie udało się ustawić API hoteli.')
      return
    }

    const controller = new AbortController()
    setApiCapacity(null)
    setCapacityError(null)
    fetch(endpoint, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Nie udało się pobrać liczby miejsc (HTTP ${res.status}).`)
        return res.json() as Promise<HotelAvailabilityResponse>
      })
      .then((data) => {
        if (!data.overall || !Array.isArray(data.hotels)) {
          throw new Error('API zwróciło nieprawidłowy format dostępności hoteli.')
        }

        if (capacityScope === 'selectedHotels') {
          const ids = new Set(
            (selectedHotelIds ?? '')
              .split(',')
              .map((id) => id.trim())
              .filter(Boolean),
          )
          const hotels = data.hotels.filter((hotel) => ids.has(hotel.id))
          if (ids.size === 0) throw new Error('Nie wybrano hoteli do wyświetlenia.')
          if (hotels.length !== ids.size) throw new Error('Nie znaleziono co najmniej jednego wybranego hotelu.')
          setApiCapacity(sumCapacity(hotels.map((hotel) => hotel.availability)))
        } else {
          setApiCapacity(data.overall)
        }
      })
      .catch((error: unknown) => {
        if (typeof error === 'object' && error && 'name' in error && error.name === 'AbortError') return
        setApiCapacity(null)
        setCapacityError(error instanceof Error ? error.message : 'Nie udało się pobrać liczby miejsc.')
      })

    return () => controller.abort()
  }, [usesApiCapacity, capacityApiProtocol, capacityApiDomain, capacityScope, selectedHotelIds])

  const displayedCapacity = usesApiCapacity
    ? apiCapacity && {
        limit: apiCapacity.totalCapacity,
        remaining: apiCapacity.availableUnoccupiedCapacity + apiCapacity.blockedUnoccupiedCapacity,
      }
    : capacityLimit != null && spotsRemaining != null && { limit: capacityLimit, remaining: spotsRemaining }

  const capacityVisible = showCapacity && displayedCapacity

  const capacityText = 'text-[15px] font-semibold uppercase tracking-[0.1em] text-graphite-dark/80'

  return (
    // Full-bleed brand band: the orange gradient is the section's background, not a card.
    <section
      className="relative w-full overflow-hidden"
      style={{
        background:
          'radial-gradient(45% 140% at 0% 100%, rgba(75,0,130,0.45), transparent 60%), radial-gradient(35% 120% at 100% 0%, rgba(248,73,73,0.4), transparent 70%), linear-gradient(180deg, #ff9a42, #e07a28)',
      }}
    >
      <div className="container flex flex-col gap-8 py-16 md:py-20 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex min-w-0 flex-col gap-3">
          {metaLine && (
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-graphite-dark/70">
              <HighlightedText>{metaLine}</HighlightedText>
            </p>
          )}

          {heading && (
            <h2 className="font-rajdhani text-3xl font-bold uppercase leading-[1.05] tracking-tight text-graphite-dark sm:text-4xl md:text-[2.75rem]">
              <HighlightedText highlightClassName="text-indigo">{heading}</HighlightedText>
            </h2>
          )}

          {capacityVisible && (
            <p className={cn(capacityText, 'mt-1 flex flex-wrap items-center gap-3')}>
              <span>Limit miejsc: {displayedCapacity.limit}</span>
              <Sticker color="graphite" rotate={-3}>
                Zostało: {displayedCapacity.remaining}
              </Sticker>
            </p>
          )}
          {showCapacity && usesApiCapacity && !displayedCapacity && !capacityError && (
            <p className={capacityText}>Ładowanie dostępności…</p>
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
