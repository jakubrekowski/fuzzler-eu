import Link from 'next/link'
import React from 'react'

import { buttonVariants } from '@/components/ui/button'
import { Sticker } from '@/components/ui/sticker'
import { ThemeDecor } from '@/themes/decor'

export default function NotFound() {
  return (
    <section className="relative isolate overflow-hidden bg-brand-glow border-b border-veil/10">
        <ThemeDecor slot="hero" />
      <div className="container pt-below-header pb-24">
        <Sticker color="orange" rotate={-4}>
          Błąd 404
        </Sticker>
        <h1 className="h-section mt-6">
          Tu nic <span className="text-orange">nie ma</span>
        </h1>
        <p className="mt-6 max-w-[48ch] text-lg leading-relaxed text-cream-dim">
          Ta strona nie istnieje albo zmieniła adres. Wróć na start i znajdź to, czego szukasz.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/" className={buttonVariants({ size: 'lg' })}>
            Wróć na start
          </Link>
          <Link href="/posts" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
            Zobacz wieści
          </Link>
        </div>
      </div>
    </section>
  )
}
