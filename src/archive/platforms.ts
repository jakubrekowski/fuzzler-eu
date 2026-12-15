/**
 * Platforms that host external albums and videos. The platform is detected from the pasted URL
 * (albums and videos `beforeValidate`) and drawn as a round rubber stamp with its logo.
 * Logos are Simple Icons (CC0) symbols in `archive/components/ArchiveDefs`.
 */
export const platforms = {
  'google-photos': { label: 'Google Photos', hosts: [/photos\.google\.com$/, /photos\.app\.goo\.gl$/] },
  flickr: { label: 'Flickr', hosts: [/(^|\.)flickr\.com$/, /^flic\.kr$/] },
  icloud: { label: 'iCloud', hosts: [/(^|\.)icloud\.com$/] },
  'google-drive': { label: 'Google Drive', hosts: [/drive\.google\.com$/] },
  youtube: { label: 'YouTube', hosts: [/(^|\.)youtube\.com$/, /^youtu\.be$/, /youtube-nocookie\.com$/] },
  vimeo: { label: 'Vimeo', hosts: [/(^|\.)vimeo\.com$/] },
  instagram: { label: 'Instagram', hosts: [/(^|\.)instagram\.com$/] },
  telegram: { label: 'Telegram', hosts: [/^t\.me$/, /(^|\.)telegram\.(me|org)$/] },
  other: { label: 'Link', hosts: [] },
} as const satisfies Record<string, { label: string; hosts: readonly RegExp[] }>

export type PlatformId = keyof typeof platforms

export const platformOptions = Object.entries(platforms).map(([value, { label }]) => ({
  label,
  value,
}))

/** Platforms whose logo is in the SVG sprite (everything but `other`). */
export const platformHasIcon = (id: string | null | undefined): id is Exclude<PlatformId, 'other'> =>
  Boolean(id && id !== 'other' && id in platforms)

export const detectPlatform = (url?: string | null): PlatformId | null => {
  if (!url) return null
  let host: string
  try {
    host = new URL(url).hostname.replace(/^www\./, '').toLowerCase()
  } catch {
    return null
  }
  for (const [id, { hosts }] of Object.entries(platforms)) {
    if (hosts.some((re) => re.test(host))) return id as PlatformId
  }
  return 'other'
}

/** Platforms where an external album is a playlist of films. */
export const isVideoPlatform = (id?: string | null) => id === 'youtube' || id === 'vimeo'

export const platformLabel = (id?: string | null) =>
  id && id in platforms ? platforms[id as PlatformId].label : platforms.other.label

/** YouTube video id from any of its URL shapes (watch, youtu.be, shorts, embed). */
export const youtubeId = (url?: string | null): string | null => {
  if (!url) return null
  try {
    const u = new URL(url)
    if (u.hostname === 'youtu.be') return u.pathname.slice(1) || null
    if (u.searchParams.get('v')) return u.searchParams.get('v')
    const m = u.pathname.match(/\/(shorts|embed|live)\/([\w-]{6,})/)
    return m?.[2] ?? null
  } catch {
    return null
  }
}

export const vimeoId = (url?: string | null): string | null => {
  if (!url) return null
  const m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  return m?.[1] ?? null
}

/** Privacy-friendly embed URL for click-to-play, or null when the platform can't be embedded. */
export const embedUrl = (url?: string | null): string | null => {
  const yt = youtubeId(url)
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0`
  const vm = vimeoId(url)
  if (vm) return `https://player.vimeo.com/video/${vm}?autoplay=1&dnt=1`
  return null
}
