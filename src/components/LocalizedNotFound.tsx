'use client'

import Link from 'next/link'
import React from 'react'

import { buttonVariants } from '@/components/ui/button'
import { Sticker } from '@/components/ui/sticker'
import { ThemeDecor } from '@/themes/decor'
import { useDictionary, useLocale } from '@/i18n/client'
import { routes } from '@/i18n/paths'

/** 404 body for every localized route (re-exported as `not-found.tsx` in each route segment). */
export default function LocalizedNotFound() {
  const locale = useLocale()
  const t = useDictionary().notFound

  return (
    <section className="relative isolate overflow-hidden bg-brand-glow border-b border-veil/10">
      <ThemeDecor slot="hero" />
      <div className="container pt-below-header pb-24">
        <Sticker color="orange" rotate={-4}>
          {t.sticker}
        </Sticker>
        <h1 className="h-section mt-6">
          {t.titleLead} <span className="text-orange">{t.titleAccent}</span>
        </h1>
        <p className="mt-6 max-w-[48ch] text-lg leading-relaxed text-cream-dim">{t.description}</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href={routes.home(locale)} className={buttonVariants({ size: 'lg' })}>
            {t.goHome}
          </Link>
          <Link
            href={routes.posts(locale)}
            className={buttonVariants({ variant: 'outline', size: 'lg' })}
          >
            {t.goNews}
          </Link>
        </div>
      </div>
    </section>
  )
}
