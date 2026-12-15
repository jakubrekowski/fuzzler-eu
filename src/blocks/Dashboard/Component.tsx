import React from 'react'
import type { DashboardBlock as DashboardBlockProps, Media } from '@/payload-types'
import { SectionHeader } from '@/components/SectionHeader'
import { HighlightedText } from '@/components/HighlightedText'
import * as LucideIcons from 'lucide-react'
import { MapPin } from 'lucide-react'
import { Media as MediaComponent } from '@/components/Media'

import { InteractiveMap } from '@/blocks/lazyClientBlocks'
import { getServerDictionary } from '@/i18n/server'
import type { Dictionary } from '@/i18n/dictionaries'
import {
  googleDirectionsUrl,
  isValidLatLng,
  jakdojadeRouteUrl,
  normalizeGoogleEmbedUrl,
  type MapPoint,
  type PlaceKind,
} from './mapShared'

type StatCard = DashboardBlockProps['stat1']
type MapData = NonNullable<DashboardBlockProps['map']>

/** Flattens the CMS map data into plain points with pre-built links for the client map. */
const buildMapPoints = (
  map: MapData | null | undefined,
  t: Dictionary['dashboard'],
): MapPoint[] => {
  if (!map) return []
  const city = map.jakdojadeCity?.trim()
  const points: MapPoint[] = []

  const venueLoc = map.venue?.location
  const venue = isValidLatLng(venueLoc)
    ? { lat: venueLoc.lat, lng: venueLoc.lng, name: map.venue?.name || t.venueFallback }
    : null

  if (venue) {
    points.push({
      id: 'venue',
      kind: 'venue',
      name: venue.name,
      address: map.venue?.address,
      lat: venue.lat,
      lng: venue.lng,
      // From wherever the visitor is: Jakdojade asks for the start point.
      jakdojadeUrl: city ? jakdojadeRouteUrl(city, null, venue) : null,
      jakdojadeLabel: t.jakdojadeToVenue,
      directionsUrl: googleDirectionsUrl(venue),
    })
  }

  map.places?.forEach((place, i) => {
    const loc = place.location
    if (!isValidLatLng(loc) || !place.name) return
    const here = { lat: loc.lat, lng: loc.lng, name: place.name }
    const direction = place.jakdojade
    const jakdojadeUrl =
      city && venue && direction && direction !== 'none'
        ? direction === 'toVenue'
          ? jakdojadeRouteUrl(city, here, venue)
          : jakdojadeRouteUrl(city, venue, here)
        : null

    points.push({
      id: place.id || `place-${i}`,
      kind: (place.kind || 'other') as PlaceKind,
      name: place.name,
      description: place.description,
      distance: place.distance,
      lat: loc.lat,
      lng: loc.lng,
      lines: (place.lines || [])
        .filter((line) => line.number)
        .map((line) => ({ number: line.number, type: line.type, direction: line.direction })),
      jakdojadeUrl,
      jakdojadeLabel:
        direction === 'toVenue'
          ? t.timetableFromHere(venue?.name ?? '')
          : t.timetableToHere(venue?.name ?? ''),
      link: place.link,
      linkLabel: place.linkLabel,
      directionsUrl: googleDirectionsUrl(loc),
    })
  })

  return points
}

export const DashboardBlockComponent: React.FC<DashboardBlockProps> = (props) => {
  const {
    tagline,
    title,
    description,
    mainMedia,
    stat1,
    stat2,
    infoCard,
    features,
    featuresTagline,
    anchor,
    map,
  } = props

  const t = getServerDictionary().dashboard
  const mapPoints = mainMedia?.type === 'interactive' ? buildMapPoints(map, t) : []
  const googleEmbedUrl = mainMedia?.type === 'map' ? normalizeGoogleEmbedUrl(mainMedia.mapUrl) : null

  const renderIcon = (iconName: string | null | undefined, size: number = 24) => {
    if (!iconName) return null
    const normalizedName = iconName
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join('')

    const IconComponent = (LucideIcons as any)[normalizedName] || (LucideIcons as any)[iconName]

    if (IconComponent) {
      return <IconComponent size={size} />
    }
    return <MapPin size={size} />
  }

  const stats = [stat1, stat2].filter(
    (stat): stat is NonNullable<StatCard> => Boolean(stat?.title || stat?.value),
  )

  const hasDojazd = Boolean(featuresTagline || (features && features.length > 0))

  return (
    <div className="container py-24" id={anchor || undefined}>
      {(tagline || title || description) && (
        <div className="mb-16">
          <SectionHeader
            tagline={tagline || undefined}
            title={title || ''}
            description={description || undefined}
          />
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-10 lg:gap-12">
        {/* Map — left column */}
        {mapPoints.length > 0 ? (
          <div className="lg:flex-[3] min-w-0">
            <InteractiveMap points={mapPoints} maxZoom={map?.zoom || 16} title={mainMedia?.title?.replace(/\[\[|\]\]/g, '')} />
          </div>
        ) : (
          <div className="fz-photo lg:flex-[3] relative rounded-2xl overflow-hidden bg-graphite min-h-[360px] lg:min-h-[480px]">
            {googleEmbedUrl ? (
              <iframe
                src={googleEmbedUrl}
                title={mainMedia?.title || t.mapTitle}
                className="absolute inset-0 w-full h-full border-0 dark:invert dark:hue-rotate-180 dark:brightness-90"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : mainMedia?.type === 'media' && mainMedia.image && typeof mainMedia.image === 'object' ? (
              <MediaComponent
                resource={mainMedia.image as Media}
                alt={mainMedia.title || undefined}
                fill
                size="(max-width: 1023px) 100vw, 60vw"
                imgClassName="object-cover"
                htmlElement={null}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-graphite">
                <MapPin className="text-cream/10" size={96} />
              </div>
            )}

            {mainMedia?.title && (
              <div className="absolute top-4 left-4 rounded-full bg-graphite-dark px-3 py-1">
                <span className="text-[13px] font-bold uppercase tracking-[0.12em] text-cream">
                  <HighlightedText>{mainMedia.title}</HighlightedText>
                </span>
              </div>
            )}
          </div>
        )}

        {/* Sidebar — plain typography, separated by hairlines (no stat cards / icon boxes) */}
        <div className="fz-sheet lg:flex-[2] flex flex-col gap-10 min-w-0">
          {stats.length > 0 && (
            <dl className="grid grid-cols-2 gap-6">
              {stats.map((stat, i) => (
                <div key={i} className="border-t border-veil/15 pt-4">
                  <dt className="meta">
                    <HighlightedText>{stat.title}</HighlightedText>
                  </dt>
                  <dd className="mt-2 font-rajdhani text-4xl font-bold uppercase leading-none tracking-tight text-cream">
                    <HighlightedText>{stat.value}</HighlightedText>
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {infoCard?.title && (
            <div className="border-t border-veil/15 pt-4">
              <h3 className="h-item">
                <HighlightedText>{infoCard.title}</HighlightedText>
              </h3>
              {infoCard.content && (
                <address className="mt-3 not-italic text-cream-dim leading-relaxed">
                  {infoCard.content.split('\n').map((line, i) => (
                    <p key={i}>
                      <HighlightedText>{line}</HighlightedText>
                    </p>
                  ))}
                </address>
              )}
            </div>
          )}

          {hasDojazd && (
            <div>
              {featuresTagline && (
                <h3 className="h-item mb-4 text-xl">
                  <HighlightedText>{featuresTagline}</HighlightedText>
                </h3>
              )}
              {features && features.length > 0 && (
                <ul className="divide-y divide-veil/10 border-y border-veil/10">
                  {features.map((feature, i) => (
                    <li key={feature.id ?? i} className="flex gap-4 py-4">
                      <span className="mt-0.5 shrink-0 text-orange">{renderIcon(feature.icon, 20)}</span>
                      <div className="min-w-0">
                        {feature.title && (
                          <p className="font-rajdhani text-lg font-bold uppercase leading-tight tracking-wide text-cream">
                            <HighlightedText>{feature.title}</HighlightedText>
                          </p>
                        )}
                        {feature.description && (
                          <p className="mt-1 text-cream-dim leading-relaxed">
                            <HighlightedText>{feature.description}</HighlightedText>
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
