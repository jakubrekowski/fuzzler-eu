/**
 * Site theme registry — the single source of truth for which themes exist.
 *
 * Kept free of React/JSX so it can be imported by the Payload config (admin select),
 * server components (layout) and client components alike.
 *
 * A theme is:
 *  - a token set in `src/themes/<id>/theme.css` (scoped to `[data-site-theme='<id>']`),
 *  - the colour modes it supports (one mode = fixed, two modes = visitors may switch / follow system),
 *  - optional decor components registered in `src/themes/decor.tsx` (e.g. animated hero layers).
 */

export type ColorMode = 'light' | 'dark'
export type ModePreference = ColorMode | 'system'

export type SiteThemeDefinition = {
  label: string
  /** First entry is the fallback when JS is off and the system preference is unknown. */
  modes: readonly [ColorMode] | readonly [ColorMode, ColorMode]
  /** Browser UI colour (`<meta name="theme-color">`) per mode. */
  themeColor: Partial<Record<ColorMode, string>>
}

export const siteThemes = {
  fuzzler: {
    label: 'Fuzzler (domyślny)',
    modes: ['dark'],
    themeColor: { dark: '#1b1b19' },
  },
  water: {
    label: 'Woda — Low tide',
    modes: ['dark', 'light'],
    themeColor: { dark: '#0a1a24', light: '#eef2ec' },
  },
} as const satisfies Record<string, SiteThemeDefinition>

export type SiteThemeId = keyof typeof siteThemes

export const defaultSiteTheme: SiteThemeId = 'fuzzler'

export const modeStorageKey = 'fuzzler-color-mode'

export function isSiteThemeId(value: unknown): value is SiteThemeId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(siteThemes, value)
}

export function resolveSiteTheme(value: unknown): SiteThemeId {
  return isSiteThemeId(value) ? value : defaultSiteTheme
}

export function themeHasModeSwitch(id: SiteThemeId): boolean {
  return siteThemes[id].modes.length > 1
}

export const siteThemeOptions = (Object.keys(siteThemes) as SiteThemeId[]).map((id) => ({
  label: siteThemes[id].label,
  value: id,
}))

/**
 * Blocking inline script for `<head>`. Runs before the first paint, so a theme with two
 * modes never flashes the wrong one. Single-mode themes get `data-mode` from the server
 * and the script exits immediately.
 */
export function getColorModeInitScript(): string {
  return `(function(){try{var d=document.documentElement;if(d.getAttribute('data-mode-switch')!=='1')return;var p=null;try{p=localStorage.getItem('${modeStorageKey}')}catch(e){}var m=(p==='light'||p==='dark')?p:(window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');d.setAttribute('data-mode',m);d.setAttribute('data-mode-pref',p==='light'||p==='dark'?p:'system')}catch(e){}})();`
}
