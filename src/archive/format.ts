import type { Album, Season } from '@/payload-types'
import type { Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'

const TZ = 'Europe/Warsaw'

const parts = (iso: string) => {
  const d = new Date(iso)
  const f = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric' })
  const [day, month, year] = f.format(d).split('/')
  return { day, month, year }
}

export const seasonYear = (season: Pick<Season, 'startDate' | 'endDate'>): string =>
  season.startDate ? parts(season.startDate).year : season.endDate ? parts(season.endDate).year : ''

/** `29–31.08.2025`, `30.06–02.07.2025` or `31.12.2024–02.01.2025`. */
export const seasonDates = (season: Pick<Season, 'startDate' | 'endDate'>): string => {
  if (!season.startDate) return season.endDate ? `${parts(season.endDate).day}.${parts(season.endDate).month}.${parts(season.endDate).year}` : ''
  const a = parts(season.startDate)
  if (!season.endDate) return `${a.day}.${a.month}.${a.year}`
  const b = parts(season.endDate)
  if (a.year !== b.year) return `${a.day}.${a.month}.${a.year}–${b.day}.${b.month}.${b.year}`
  if (a.month !== b.month) return `${a.day}.${a.month}–${b.day}.${b.month}.${b.year}`
  if (a.day === b.day) return `${a.day}.${a.month}.${a.year}`
  return `${a.day}–${b.day}.${b.month}.${b.year}`
}

/** `Sezon 2` from the number, else the season's own title. */
export const seasonName = (season: Pick<Season, 'number' | 'title'>, locale: Locale) =>
  season.number != null ? getDictionary(locale).editions.season(season.number) : season.title

/** Album summary for link previews: its description, else `Sezon 1 · Ameliówka · 8 zdjęć`. */
export const albumDescription = (
  album: Pick<Album, 'description'>,
  season: Pick<Season, 'number' | 'title' | 'location'>,
  photos: number,
  locale: Locale,
) =>
  album.description ||
  [seasonName(season, locale), season.location, photos ? getDictionary(locale).editions.photos(photos) : null]
    .filter(Boolean)
    .join(' · ')

/** Folder tab: `Sezon 2 · 2025`. */
export const seasonTab = (season: Season, locale: Locale) =>
  [seasonName(season, locale), seasonYear(season)].filter(Boolean).join(' · ')
