import type { Metadata } from 'next'

import { cn } from '@/utilities/ui'
import { Rajdhani, JetBrains_Mono } from 'next/font/google'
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

import { AdminBar } from '@/components/AdminBar'
import { FixedHeaderHeight } from '@/components/FixedHeaderHeight'
import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'
import { Providers } from '@/providers'
import { getMetadataBase } from '@/utilities/getMetadataBase'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { getSiteOgImageUrl } from '@/utilities/og/url'
import { draftMode } from 'next/headers'

import './globals.css'

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { isEnabled } = await draftMode()

  return (
    <html
      className={cn(rajdhani.variable, jetbrainsMono.variable)}
      // The site has a single (dark) palette — set it on the server so the first paint is final.
      data-theme="dark"
      lang="pl"
      suppressHydrationWarning
    >
      <head>
        <link href="/favicon.ico" rel="icon" sizes="32x32" />
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
        <meta name="theme-color" content="#1b1b19" />
      </head>
      <body>
        <Providers>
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
      </body>
    </html>
  )
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    metadataBase: await getMetadataBase(),
    openGraph: mergeOpenGraph({
      images: [{ url: getSiteOgImageUrl() }],
    }),
    twitter: {
      card: 'summary_large_image',
      images: [getSiteOgImageUrl()],
    },
  }
}
