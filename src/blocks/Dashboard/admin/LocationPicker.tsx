'use client'

import 'leaflet/dist/leaflet.css'

import type * as Leaflet from 'leaflet'
import { Button, useField, useFormFields } from '@payloadcms/ui'
import type { UIFieldClientComponent } from 'payload'
import React, { useCallback, useEffect, useRef, useState } from 'react'

type LatLng = { lat: number; lng: number }
type SearchResult = { display_name: string; lat: string; lon: string }

const DEFAULT_CENTER: LatLng = { lat: 52.2297, lng: 21.0122 } // Warszawa
const round = (n: number) => Math.round(n * 1e6) / 1e6
const valid = (lat: unknown, lng: unknown): boolean =>
  typeof lat === 'number' && typeof lng === 'number' && Number.isFinite(lat) && Number.isFinite(lng)

const pinHtml = (color: string, size: number) =>
  `<span style="display:block;width:${size}px;height:${size}px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${color};border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.45)"></span>`

/** "52.1, 21.0", "52.1 21.0" or a Google Maps link containing "@52.1,21.0" / "?q=52.1,21.0". */
const parseCoordinates = (input: string): LatLng | null => {
  const match =
    input.match(/@(-?\d+\.\d+),\s*(-?\d+\.\d+)/) ||
    input.match(/[?&](?:q|query|ll)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/) ||
    input.trim().match(/^(-?\d+(?:\.\d+)?)[,;\s]+(-?\d+(?:\.\d+)?)$/)
  if (!match) return null
  const lat = Number(match[1])
  const lng = Number(match[2])
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null
}

/**
 * Map picker for a `location` group: click the map, drag the pin, search an address
 * (OpenStreetMap Nominatim) or paste coordinates / a Google Maps link. Writes the sibling
 * `lat` and `lng` number fields.
 */
export const LocationPicker: UIFieldClientComponent = ({ path, readOnly }) => {
  const base = path.replace(/\.[^.]+$/, '')
  const latField = useField<number | null>({ path: `${base}.lat` })
  const lngField = useField<number | null>({ path: `${base}.lng` })

  // Show the venue as a reference point on the pickers of the other markers.
  const placesIndex = base.lastIndexOf('.places.')
  const venueBase = placesIndex >= 0 ? `${base.slice(0, placesIndex)}.venue.location` : null
  const venue = useFormFields(([fields]) => {
    if (!venueBase) return null
    const lat = fields[`${venueBase}.lat`]?.value
    const lng = fields[`${venueBase}.lng`]?.value
    return valid(lat, lng) ? `${lat},${lng}` : null
  })

  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<Leaflet.Map | null>(null)
  const markerRef = useRef<Leaflet.Marker | null>(null)
  const venueMarkerRef = useRef<Leaflet.Marker | null>(null)
  const leafletRef = useRef<typeof Leaflet | null>(null)
  const setRef = useRef<(pos: LatLng) => void>(() => {})
  /** Whether the map has been centred on a value yet (recentre on first value / new search). */
  const hadValue = useRef(false)

  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [status, setStatus] = useState<string | null>(null)
  const [mapReady, setMapReady] = useState(false)

  const lat = latField.value
  const lng = lngField.value
  const hasValue = valid(lat, lng)

  const setPosition = useCallback(
    (pos: LatLng) => {
      if (readOnly) return
      latField.setValue(round(pos.lat))
      lngField.setValue(round(pos.lng))
    },
    [latField, lngField, readOnly],
  )
  setRef.current = setPosition

  // Create the map once.
  useEffect(() => {
    let cancelled = false
    void import('leaflet').then(({ default: L }) => {
      const el = containerRef.current
      if (cancelled || !el) return
      leafletRef.current = L
      const map = L.map(el, { scrollWheelZoom: true })
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 19,
      }).addTo(map)
      map.on('click', (e: Leaflet.LeafletMouseEvent) => setRef.current(e.latlng))
      mapRef.current = map
      // The admin may render the field inside a collapsed row; fix the size once it is visible.
      const ro = new ResizeObserver(() => map.invalidateSize())
      ro.observe(el)
      map.once('unload', () => ro.disconnect())
      map.setView(DEFAULT_CENTER, 12)
      setMapReady(true)
    })
    return () => {
      cancelled = true
      mapRef.current?.remove()
      mapRef.current = null
      markerRef.current = null
      venueMarkerRef.current = null
      setMapReady(false)
      hadValue.current = false
    }
  }, [])

  // Sync the pin with the field values (also when typed by hand).
  useEffect(() => {
    const map = mapRef.current
    const L = leafletRef.current
    if (!mapReady || !map || !L) return
    if (!hasValue) {
      markerRef.current?.remove()
      markerRef.current = null
      return
    }
    const pos = L.latLng(lat as number, lng as number)
    if (!markerRef.current) {
      markerRef.current = L.marker(pos, {
        draggable: !readOnly,
        icon: L.divIcon({ className: '', html: pinHtml('#f37b35', 26), iconSize: [26, 26], iconAnchor: [13, 30] }),
      }).addTo(map)
      markerRef.current.on('dragend', () => setRef.current(markerRef.current!.getLatLng()))
    } else {
      markerRef.current.setLatLng(pos)
    }
    if (!hadValue.current || !map.getBounds().pad(-0.1).contains(pos)) {
      map.setView(pos, Math.max(map.getZoom(), hadValue.current ? map.getZoom() : 16))
    }
    hadValue.current = true
  }, [mapReady, hasValue, lat, lng, readOnly])

  // Venue reference pin.
  useEffect(() => {
    const map = mapRef.current
    const L = leafletRef.current
    if (!mapReady || !map || !L) return
    venueMarkerRef.current?.remove()
    venueMarkerRef.current = null
    if (!venue) return
    const [vLat, vLng] = venue.split(',').map(Number) as [number, number]
    venueMarkerRef.current = L.marker([vLat, vLng], {
      interactive: false,
      icon: L.divIcon({ className: '', html: pinHtml('#6b6460', 18), iconSize: [18, 18], iconAnchor: [9, 22] }),
    }).addTo(map)
    if (!hadValue.current) map.setView([vLat, vLng], 16)
  }, [mapReady, venue])

  const search = async (e?: React.FormEvent | React.KeyboardEvent) => {
    e?.preventDefault()
    const q = query.trim()
    if (!q) return
    const coords = parseCoordinates(q)
    if (coords) {
      setPosition(coords)
      setResults([])
      setStatus(null)
      return
    }
    setStatus('Szukam…')
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=pl&q=${encodeURIComponent(q)}`,
      )
      const data = (await res.json()) as SearchResult[]
      setResults(data)
      setStatus(data.length ? null : 'Nic nie znaleziono.')
    } catch {
      setStatus('Wyszukiwanie niedostępne — kliknij na mapie albo wklej współrzędne.')
    }
  }

  return (
    <div style={{ marginBottom: 'var(--base)' }}>
      {!readOnly && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
          <input
            className="field-type text"
            style={{
              flex: 1,
              padding: '8px 12px',
              border: '1px solid var(--theme-elevation-150)',
              borderRadius: 'var(--style-radius-s)',
              background: 'var(--theme-input-bg)',
              color: 'var(--theme-text)',
            }}
            value={query}
            placeholder="Szukaj adresu albo wklej współrzędne / link Google Maps"
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void search(e)
            }}
          />
          <Button buttonStyle="secondary" size="small" margin={false} onClick={() => void search()}>
            Szukaj
          </Button>
          {hasValue && (
            <Button
              buttonStyle="subtle"
              size="small"
              margin={false}
              onClick={() => {
                latField.setValue(null)
                lngField.setValue(null)
                hadValue.current = false
              }}
            >
              Wyczyść
            </Button>
          )}
        </div>
      )}

      {status && <p style={{ margin: '0 0 8px', opacity: 0.7 }}>{status}</p>}
      {results.length > 0 && (
        <ul style={{ listStyle: 'none', margin: '0 0 8px', padding: 0 }}>
          {results.map((r) => (
            <li key={`${r.lat},${r.lon}`}>
              <button
                type="button"
                style={{
                  all: 'unset',
                  cursor: 'pointer',
                  display: 'block',
                  padding: '4px 0',
                  textDecoration: 'underline',
                }}
                onClick={() => {
                  setPosition({ lat: Number(r.lat), lng: Number(r.lon) })
                  hadValue.current = false
                  setResults([])
                }}
              >
                {r.display_name}
              </button>
            </li>
          ))}
        </ul>
      )}

      <div
        ref={containerRef}
        style={{
          height: 320,
          borderRadius: 'var(--style-radius-m)',
          overflow: 'hidden',
          border: '1px solid var(--theme-elevation-150)',
          cursor: readOnly ? 'default' : 'crosshair',
        }}
      />
      <p style={{ margin: '6px 0 0', fontSize: 12, opacity: 0.65 }}>
        {readOnly
          ? 'Tylko do odczytu.'
          : 'Kliknij na mapie, żeby postawić znacznik; przeciągnij go, żeby poprawić.'}
        {venue ? ' Szary punkt to miejsce wydarzenia.' : ''}
      </p>
    </div>
  )
}
