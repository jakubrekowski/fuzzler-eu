/**
 * Licences offered for photos and videos in the edition archive. `url` goes into JSON-LD
 * (`license`), so Google Images can show the licence badge; `short` is printed on the instax frame.
 */
export const licenses = {
  'cc-by-4.0': {
    label: 'CC BY 4.0',
    short: 'CC BY 4.0',
    url: 'https://creativecommons.org/licenses/by/4.0/',
  },
  'cc-by-sa-4.0': {
    label: 'CC BY-SA 4.0',
    short: 'CC BY-SA 4.0',
    url: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  'cc-by-nc-4.0': {
    label: 'CC BY-NC 4.0',
    short: 'CC BY-NC 4.0',
    url: 'https://creativecommons.org/licenses/by-nc/4.0/',
  },
  'cc-by-nc-sa-4.0': {
    label: 'CC BY-NC-SA 4.0',
    short: 'CC BY-NC-SA 4.0',
    url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
  },
  'cc-by-3.0': {
    label: 'CC BY 3.0',
    short: 'CC BY 3.0',
    url: 'https://creativecommons.org/licenses/by/3.0/',
  },
  'cc-by-sa-3.0': {
    label: 'CC BY-SA 3.0',
    short: 'CC BY-SA 3.0',
    url: 'https://creativecommons.org/licenses/by-sa/3.0/',
  },
  'cc-by-2.0': {
    label: 'CC BY 2.0',
    short: 'CC BY 2.0',
    url: 'https://creativecommons.org/licenses/by/2.0/',
  },
  'cc-by-sa-2.0': {
    label: 'CC BY-SA 2.0',
    short: 'CC BY-SA 2.0',
    url: 'https://creativecommons.org/licenses/by-sa/2.0/',
  },
  cc0: {
    label: 'CC0 (domena publiczna)',
    short: 'CC0',
    url: 'https://creativecommons.org/publicdomain/zero/1.0/',
  },
  'public-domain': {
    label: 'Domena publiczna',
    short: 'domena publ.',
    url: 'https://creativecommons.org/publicdomain/mark/1.0/',
  },
  'all-rights-reserved': {
    label: 'Wszystkie prawa zastrzeżone',
    short: '© autor',
    url: null,
  },
} as const satisfies Record<string, { label: string; short: string; url: string | null }>

export type LicenseId = keyof typeof licenses

export const DEFAULT_LICENSE: LicenseId = 'all-rights-reserved'

export const licenseOptions = Object.entries(licenses).map(([value, { label }]) => ({
  label,
  value,
}))

const getLicense = (id?: string | null) =>
  id && id in licenses ? licenses[id as LicenseId] : licenses[DEFAULT_LICENSE]

type LicensedAlbum = {
  defaultLicense?: string | null
  author?: number | { defaultLicense?: string | null } | null
}

/** Licence of every photo in an album: the album's own, else its author's default. */
export const albumLicense = (album: LicensedAlbum) =>
  getLicense(
    album.defaultLicense || (album.author && typeof album.author === 'object' ? album.author.defaultLicense : null),
  )
