import type { Metadata } from 'next'

import { cn } from '@/utilities/ui'
import { Caveat, Rajdhani, JetBrains_Mono } from 'next/font/google'
import React from 'react'

// Two families only: Rajdhani (UI + headings) and JetBrains Mono (labels, code).
// `latin-ext` covers Polish diacritics (ą, ę, ś, ż…) so they never swap in late.
const rajdhani = Rajdhani({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-rajdhani',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
  // Mono is only used for small labels — don't compete with Rajdhani for early bandwidth.
  preload: false,
})

// Handwriting on post-its and instax captions (edition archive). Not preloaded: only archive
// blocks use it, and the browser fetches it when they render.
const caveat = Caveat({
  subsets: ['latin', 'latin-ext'],
  weight: ['600', '700'],
  variable: '--font-caveat',
  display: 'swap',
  preload: false,
})

import { AdminBar } from '@/components/AdminBar'
import { FixedHeaderHeight } from '@/components/FixedHeaderHeight'
import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'
import { Providers } from '@/providers'
import { getMetadataBase } from '@/utilities/getMetadataBase'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getSiteOgImageUrl } from '@/utilities/og/url'
import { draftMode } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { isLocale, locales, ogLocales } from '@/i18n/config'
import { LocaleProvider } from '@/i18n/client'
import { getDictionary } from '@/i18n/dictionaries'
import { setRequestLocale } from '@/i18n/server'
import { getSiteLocales, primarySiteLocale } from '@/i18n/site'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { JsonLd } from '@/components/JsonLd'
import { getJsonLdContext } from '@/utilities/jsonLd/context'
import { siteGraph } from '@/utilities/jsonLd/graph'
import {
  getColorModeInitScript,
  resolveSiteTheme,
  siteThemes,
  themeHasModeSwitch,
} from '@/themes/registry'

import '../globals.css'

type LayoutProps = { children: React.ReactNode; params: Promise<{ locale: string }> }

// Nothing is prerendered at build time: the production image is built without database access,
// so build-time pages would bake in empty/placeholder content (and stay cached). Every page is
// rendered on its first request instead and then cached (ISR + on-demand revalidation).
export function generateStaticParams() {
  return []
}

export default async function RootLayout({ children, params }: LayoutProps) {
  const { locale: localeParam } = await params
  if (!isLocale(localeParam)) notFound()
  const siteLocales = await getSiteLocales()
  // Language switched off in site settings: send visitors to the main language's home page.
  if (!siteLocales.includes(localeParam)) redirect(`/${primarySiteLocale(siteLocales)}`)
  const locale = setRequestLocale(localeParam)
  const { isEnabled } = await draftMode()
  const siteSettings = await getCachedGlobal('site-settings', 0)()
  const themeId = resolveSiteTheme(siteSettings?.theme)
  const theme = siteThemes[themeId]
  const modeSwitch = themeHasModeSwitch(themeId)
  const baseMode = theme.modes[0]
  const jsonLdContext = await getJsonLdContext(locale)

  return (
    <html
      className={cn(rajdhani.variable, jetbrainsMono.variable, caveat.variable)}
      // Theme comes from Payload (Ustawienia witryny → Wygląd) and is rendered on the server.
      // Single-mode themes get their mode here; two-mode themes get it from the head script
      // below before first paint (stored choice, else the OS preference).
      data-site-theme={themeId}
      {...(modeSwitch ? { 'data-mode-switch': '1' } : { 'data-mode': baseMode })}
      lang={locale}
      suppressHydrationWarning
    >
      <head>
        <link href="/favicon.ico" rel="icon" sizes="32x32" />
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
        {modeSwitch && (
          <script
            // Must stay a plain inline script in <head>: it has to run before the body paints.
            dangerouslySetInnerHTML={{ __html: getColorModeInitScript() }}
          />
        )}
        <meta name="theme-color" content={theme.themeColor[baseMode]} />
        {/* Organization + WebSite on every page; routes add their own nodes linked by @id. */}
        <JsonLd graph={siteGraph(jsonLdContext)} />
      </head>
      <body>
        <LocaleProvider locale={locale} siteLocales={siteLocales}>
        <Providers themeId={themeId}>
          <div className="fixed top-0 left-0 right-0 z-[100] w-full max-w-full overflow-x-hidden pointer-events-none">
            <FixedHeaderHeight className="pointer-events-auto flex min-w-0 w-full max-w-full flex-col overflow-x-hidden">
              <AdminBar
                adminBarProps={{
                  preview: isEnabled,
                }}
              />
              <Header />
            </FixedHeaderHeight>
          </div>

          <main>{children}</main>
          <Footer />
        </Providers>
        </LocaleProvider>
      </body>
    </html>
  )
}

export async function generateMetadata({ params }: Pick<LayoutProps, 'params'>): Promise<Metadata> {
  const { locale: localeParam } = await params
  const locale = isLocale(localeParam) ? localeParam : locales[0]
  const siteLocales = await getSiteLocales()
  return {
    metadataBase: await getMetadataBase(),
    description: getDictionary(locale).meta.siteDescription,
    openGraph: mergeOpenGraph({
      description: getDictionary(locale).meta.siteDescription,
      locale: ogLocales[locale],
      alternateLocale: siteLocales.filter((l) => l !== locale).map((l) => ogLocales[l]),
      images: [{ url: getSiteOgImageUrl(locale) }],
    }),
    // No `images` here: pages inherit `twitter` as is, so an image set in the layout would win over
    // every page's own `openGraph.images`. Left out, Next copies the page's OG image.
    twitter: { card: 'summary_large_image' },
  }
}
