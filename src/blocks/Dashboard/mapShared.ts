import {
  Bus,
  CarTaxiFront,
  DoorOpen,
  Hotel,
  Info,
  MapPin,
  Plane,
  ShoppingBag,
  SquareParking,
  TrainFront,
  TrainFrontTunnel,
  TramFront,
  Utensils,
  type LucideIcon,
} from 'lucide-react'

export type PlaceKind =
  | 'hotel'
  | 'parking'
  | 'bus'
  | 'tram'
  | 'train'
  | 'metro'
  | 'taxi'
  | 'airport'
  | 'food'
  | 'shop'
  | 'entrance'
  | 'info'
  | 'other'

export type LatLng = { lat: number; lng: number }

export type MapLine = {
  number: string
  type?: 'day' | 'night' | 'express' | 'regional' | null
  direction?: string | null
}

export type MapPoint = LatLng & {
  id: string
  kind: PlaceKind | 'venue'
  name: string
  address?: string | null
  description?: string | null
  distance?: string | null
  lines?: MapLine[]
  /** Pre-built links (computed on the server so the client gets plain data). */
  jakdojadeUrl?: string | null
  jakdojadeLabel?: string | null
  link?: string | null
  linkLabel?: string | null
  directionsUrl: string
}

type KindMeta = { label: string; icon: LucideIcon; tone: 'accent' | 'transit' | 'parking' | 'neutral' }

export const placeKindMeta: Record<PlaceKind | 'venue', KindMeta> = {
  venue: { label: 'Miejsce wydarzenia', icon: Hotel, tone: 'accent' },
  hotel: { label: 'Nocleg', icon: Hotel, tone: 'neutral' },
  parking: { label: 'Parking', icon: SquareParking, tone: 'parking' },
  bus: { label: 'Przystanek autobusowy', icon: Bus, tone: 'transit' },
  tram: { label: 'Przystanek tramwajowy', icon: TramFront, tone: 'transit' },
  train: { label: 'Stacja kolejowa', icon: TrainFront, tone: 'transit' },
  metro: { label: 'Metro', icon: TrainFrontTunnel, tone: 'transit' },
  taxi: { label: 'Taxi', icon: CarTaxiFront, tone: 'neutral' },
  airport: { label: 'Lotnisko', icon: Plane, tone: 'neutral' },
  food: { label: 'Jedzenie', icon: Utensils, tone: 'neutral' },
  shop: { label: 'Sklep', icon: ShoppingBag, tone: 'neutral' },
  entrance: { label: 'Wejście', icon: DoorOpen, tone: 'neutral' },
  info: { label: 'Informacja', icon: Info, tone: 'neutral' },
  other: { label: 'Miejsce', icon: MapPin, tone: 'neutral' },
}

export const isValidLatLng = (
  loc: { lat?: number | null; lng?: number | null } | null | undefined,
): loc is LatLng =>
  typeof loc?.lat === 'number' &&
  typeof loc?.lng === 'number' &&
  Number.isFinite(loc.lat) &&
  Number.isFinite(loc.lng) &&
  Math.abs(loc.lat) <= 90 &&
  Math.abs(loc.lng) <= 180

const coord = ({ lat, lng }: LatLng) => `${lat.toFixed(6)}:${lng.toFixed(6)}`

/**
 * Route search on jakdojade.pl between two fixed points. Jakdojade has no public URL spec;
 * this is the format its own route pages use (`fc`/`tc` = "lat:lng", `fn`/`tn` = labels).
 * Without a date/time the planner searches from "now".
 */
export const jakdojadeRouteUrl = (
  city: string,
  from: (LatLng & { name?: string }) | null,
  to: (LatLng & { name?: string }) | null,
): string => {
  const params = new URLSearchParams()
  if (from) {
    params.set('fc', coord(from))
    params.set('ft', 'LOCATION_TYPE_COORDINATE')
    if (from.name) params.set('fn', from.name)
  }
  if (to) {
    params.set('tc', coord(to))
    params.set('tt', 'LOCATION_TYPE_COORDINATE')
    if (to.name) params.set('tn', to.name)
  }
  const slug = encodeURIComponent(city.trim().toLowerCase())
  return `https://jakdojade.pl/${slug}/trasa/?${params.toString()}`
}

/** Opens turn-by-turn directions in Google Maps (app on mobile) from the user's location. */
export const googleDirectionsUrl = ({ lat, lng }: LatLng): string =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`

/**
 * Accepts what editors actually paste for a Google map — the embed URL, the whole `<iframe>`
 * snippet, or a normal maps link with `@lat,lng,zoom` — and returns an embeddable URL.
 */
export const normalizeGoogleEmbedUrl = (raw: string | null | undefined): string | null => {
  if (!raw) return null
  let value = raw.trim()
  const srcMatch = value.match(/src=["']([^"']+)["']/i)
  if (srcMatch?.[1]) value = srcMatch[1].replace(/&amp;/g, '&')

  let url: URL
  try {
    url = new URL(value)
  } catch {
    return null
  }
  if (!/(^|\.)google\.[a-z.]+$/i.test(url.hostname)) return null
  if (url.pathname.startsWith('/maps/embed') || url.searchParams.get('output') === 'embed') {
    return url.toString()
  }
  const at = url.pathname.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?),(\d+(?:\.\d+)?)z/)
  const q = url.searchParams.get('q')
  if (at) {
    return `https://maps.google.com/maps?q=${at[1]},${at[2]}&z=${Math.round(Number(at[3]))}&output=embed`
  }
  if (q) return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&output=embed`
  return null
}
