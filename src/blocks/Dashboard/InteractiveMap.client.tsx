'use client'

import 'leaflet/dist/leaflet.css'

import type * as Leaflet from 'leaflet'
import { ArrowUpRight, Navigation } from 'lucide-react'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { cn } from '@/utilities/ui'

import { placeKindMeta, type MapLine, type MapPoint } from './mapShared'
import { useDictionary } from '@/i18n/client'

type Props = {
  points: MapPoint[]
  maxZoom: number
  title?: string | null
}

/** DOM nodes owned by Leaflet that React renders marker/tooltip/popup content into. */
type Slot = { id: string; icon: HTMLElement; tooltip: HTMLElement; popup: HTMLElement }

// Standard OpenStreetMap tiles: no API key; dark mode is a CSS filter on the tile pane
// (see `.fz-map` in globals.css), so switching colour mode needs no tile reload.
const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

const isTransit = (point: MapPoint) => Boolean(point.lines?.length)

export const InteractiveMap: React.FC<Props> = (props) => {
  // Remount on any data change (live preview) so Leaflet is rebuilt from scratch.
  const key = JSON.stringify([props.points, props.maxZoom, props.title])
  return <InteractiveMapInner key={key} {...props} />
}

const InteractiveMapInner: React.FC<Props> = ({ points, maxZoom, title }) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<Leaflet.Map | null>(null)
  const markersRef = useRef(new Map<string, Leaflet.Marker>())
  const [slots, setSlots] = useState<Slot[]>([])
  const [ready, setReady] = useState(false)
  const t = useDictionary().dashboard

  useEffect(() => {
    let cancelled = false
    const markers = markersRef.current

    void import('leaflet').then(({ default: L }) => {
      const el = containerRef.current
      if (cancelled || !el || points.length === 0) return

      const map = L.map(el, {
        scrollWheelZoom: false,
        // One-finger drag would trap page scrolling on phones; pinch still pans and zooms.
        dragging: !L.Browser.mobile,
        zoomControl: false,
      })
      L.control.zoom({ position: 'topright' }).addTo(map)
      if (title) {
        const TitleControl = L.Control.extend({
          onAdd: () => {
            const el = L.DomUtil.create('div', 'fz-map-title')
            el.textContent = title
            return el
          },
        })
        new TitleControl({ position: 'topleft' }).addTo(map)
      }
      mapRef.current = map

      L.tileLayer(TILE_URL, { attribution: ATTRIBUTION, maxZoom: 19 }).addTo(map)
      map.attributionControl.setPrefix(false)

      // Wheel zoom only after the user engages with the map, so it never hijacks page scroll.
      map.once('focus click', () => map.scrollWheelZoom.enable())

      // The view must exist before markers are added, or Leaflet defers creating their DOM.
      if (points.length === 1) {
        map.setView([points[0]!.lat, points[0]!.lng], maxZoom)
      } else {
        map.fitBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng])), {
          padding: [56, 56],
          maxZoom,
        })
      }

      const nextSlots: Slot[] = []
      for (const point of points) {
        const isVenue = point.kind === 'venue'
        const icon = L.divIcon({
          className: 'fz-map-marker',
          html: '',
          iconSize: isVenue ? [48, 56] : [38, 46],
          iconAnchor: isVenue ? [24, 54] : [19, 44],
        })
        const marker = L.marker([point.lat, point.lng], {
          icon,
          keyboard: true,
          riseOnHover: true,
          zIndexOffset: isVenue ? 1000 : 0,
        }).addTo(map)

        const tooltipEl = document.createElement('div')
        const popupEl = document.createElement('div')
        marker.bindTooltip(tooltipEl, {
          direction: 'top',
          offset: [0, isVenue ? -52 : -42],
          opacity: 1,
          className: 'fz-map-tooltip',
        })
        marker.bindPopup(popupEl, {
          className: 'fz-map-popup',
          offset: [0, isVenue ? -46 : -36],
          minWidth: 240,
          maxWidth: 320,
          autoPanPaddingTopLeft: [24, title ? 64 : 24],
          autoPanPaddingBottomRight: [24, 24],
        })
        marker.on('popupopen', () => marker.closeTooltip())
        marker.on('tooltipopen', () => {
          if (marker.isPopupOpen()) marker.closeTooltip()
        })

        const iconEl = marker.getElement()
        if (!iconEl) continue
        iconEl.setAttribute('aria-label', `${t.kinds[point.kind]}: ${point.name}`)
        markers.set(point.id, marker)
        nextSlots.push({ id: point.id, icon: iconEl, tooltip: tooltipEl, popup: popupEl })
      }

      setSlots(nextSlots)
      setReady(true)
    })

    return () => {
      cancelled = true
      markers.clear()
      mapRef.current?.remove()
      mapRef.current = null
    }
    // Built once per mount: the outer component remounts this one whenever the data changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const focusPoint = useCallback((id: string) => {
    const map = mapRef.current
    const marker = markersRef.current.get(id)
    if (!map || !marker) return
    map.flyTo(marker.getLatLng(), Math.max(map.getZoom(), Math.min(maxZoom, 17)), { duration: 0.5 })
    map.once('moveend', () => marker.openPopup())
  }, [maxZoom])

  const peek = useCallback((id: string, on: boolean) => {
    const marker = markersRef.current.get(id)
    if (!marker) return
    if (on) marker.openTooltip()
    else marker.closeTooltip()
  }, [])

  const byId = new Map(points.map((p) => [p.id, p]))

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="fz-map relative isolate min-h-[380px] flex-1 overflow-hidden rounded-2xl bg-graphite lg:min-h-[480px]">
        <div
          ref={containerRef}
          className="absolute inset-0"
          role="region"
          aria-label={title || t.mapTitle}
        />
        {!ready && <div className="absolute inset-0 animate-pulse bg-graphite" aria-hidden />}
      </div>

      {points.length > 1 && (
        <ul className="flex flex-wrap gap-2" aria-label={t.placesLabel}>
          {points.map((point) => {
            const Icon = placeKindMeta[point.kind].icon
            return (
              <li key={point.id}>
                <button
                  type="button"
                  onClick={() => focusPoint(point.id)}
                  onMouseEnter={() => peek(point.id, true)}
                  onMouseLeave={() => peek(point.id, false)}
                  onFocus={() => peek(point.id, true)}
                  onBlur={() => peek(point.id, false)}
                  className={cn(
                    'fz-place inline-flex items-center gap-2 rounded-full border border-veil/15 px-3 py-1.5 text-sm font-semibold text-cream transition-colors hover:border-orange hover:text-orange focus-visible:outline-2 focus-visible:outline-orange',
                    point.kind === 'venue' && 'border-orange/60',
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden />
                  <span>{point.name}</span>
                  {point.lines && point.lines.length > 0 && (
                    <span className="font-mono text-xs text-cream-dim">
                      {point.lines.map((l) => l.number).join(' · ')}
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {slots.map((slot) => {
        const point = byId.get(slot.id)
        if (!point) return null
        return (
          <React.Fragment key={slot.id}>
            {createPortal(<MarkerPin point={point} />, slot.icon)}
            {createPortal(<TooltipBody point={point} />, slot.tooltip)}
            {createPortal(<PopupBody point={point} />, slot.popup)}
          </React.Fragment>
        )
      })}
    </div>
  )
}

const MarkerPin: React.FC<{ point: MapPoint }> = ({ point }) => {
  const meta = placeKindMeta[point.kind]
  const Icon = meta.icon
  return (
    <span className="fz-pin" data-tone={meta.tone} data-venue={point.kind === 'venue' || undefined}>
      <Icon aria-hidden />
    </span>
  )
}

const LineChip: React.FC<{ line: MapLine }> = ({ line }) => (
  <span className="fz-line" data-type={line.type || 'day'}>
    {line.number}
  </span>
)

const KindLabel: React.FC<{ point: MapPoint }> = ({ point }) => (
  <>{useDictionary().dashboard.kinds[point.kind]}</>
)

const TooltipBody: React.FC<{ point: MapPoint }> = ({ point }) => (
  <div className="w-max min-w-[170px] max-w-[260px]">
    <p className="fz-map-kicker">
      <KindLabel point={point} />
    </p>
    <p className="fz-map-name">{point.name}</p>
    {point.distance && <p className="fz-map-dim">{point.distance}</p>}
    {isTransit(point) && (
      <div className="mt-2 flex flex-wrap gap-1">
        {point.lines!.map((line, i) => (
          <LineChip key={i} line={line} />
        ))}
      </div>
    )}
  </div>
)

const PopupBody: React.FC<{ point: MapPoint }> = ({ point }) => {
  const t = useDictionary().dashboard
  return (
  <div className="flex flex-col gap-2">
    <div>
      <p className="fz-map-kicker">{t.kinds[point.kind]}</p>
      <p className="fz-map-name text-lg">{point.name}</p>
      {point.address && <p className="fz-map-dim">{point.address}</p>}
      {point.distance && <p className="fz-map-dim">{point.distance}</p>}
    </div>

    {point.description && (
      <p className="whitespace-pre-line text-[15px] leading-snug">{point.description}</p>
    )}

    {isTransit(point) && (
      <ul className="flex flex-col gap-1">
        {point.lines!.map((line, i) => (
          <li key={i} className="flex items-center gap-2 text-[15px] leading-tight">
            <LineChip line={line} />
            {line.direction && <span className="fz-map-dim">→ {line.direction}</span>}
          </li>
        ))}
      </ul>
    )}

    <div className="mt-1 flex flex-wrap gap-2">
      {point.jakdojadeUrl && (
        <a className="fz-map-btn" data-primary href={point.jakdojadeUrl} target="_blank" rel="noopener noreferrer">
          {point.jakdojadeLabel || t.jakdojadeTimetable}
          <ArrowUpRight aria-hidden />
        </a>
      )}
      {point.link && (
        <a className="fz-map-btn" href={point.link} target="_blank" rel="noopener noreferrer">
          {point.linkLabel || t.more}
          <ArrowUpRight aria-hidden />
        </a>
      )}
      <a className="fz-map-btn" href={point.directionsUrl} target="_blank" rel="noopener noreferrer">
        <Navigation aria-hidden />
        {t.navigate}
      </a>
    </div>
  </div>
  )
}
