import React from 'react'
import { HighlightedText } from '@/components/HighlightedText'
import { cn } from '@/utilities/ui'
import type { Page } from '@/payload-types'
import { CMSLink } from '@/components/Link'
import RichText from '@/components/RichText'
import { ThemeDecor } from '@/themes/decor'

export const SubPageHero: React.FC<Page['hero']> = ({ links, richText, eyebrow }) => {
  return (
    <section className="isolate relative bg-brand-glow font-rajdhani text-cream overflow-hidden border-b border-veil/10 pt-below-header pb-[clamp(2.5rem,4vw+1.25rem,4.5rem)]">
        <ThemeDecor slot="hero" />

      <div className="container relative z-10 flex flex-col items-center text-center">

        <div className="max-w-[56rem]">
          {richText && (
            <RichText
              className="mb-8 last:mb-0 prose-h1:text-[clamp(40px,7vw,88px)] prose-h1:font-bold prose-h1:uppercase prose-h1:tracking-tight prose-h1:leading-[0.85] prose-p:text-lg sm:prose-p:text-xl prose-p:text-cream-dim prose-em:not-italic prose-em:text-orange"
              data={richText}
              enableGutter={false}
            />
          )}

          {eyebrow && (
            <p className="meta mb-8">
              <HighlightedText>{eyebrow}</HighlightedText>
            </p>
          )}

          {Array.isArray(links) && links.length > 0 && (
            <ul className="flex justify-center gap-3 flex-wrap">
              {links.map(({ link }, i) => {
                return (
                  <li key={i}>
                    <CMSLink
                      {...link}
                      className={cn(
                        'h-12 px-8 rounded-full flex items-center justify-center font-bold uppercase tracking-wider text-sm transition-all duration-300',
                        i === 0
                          ? 'bg-orange text-on-accent hover:scale-105 hover:shadow-[0_0_20px_var(--accent-glow)]'
                          : 'border border-veil/10 hover:bg-veil/5 hover:border-veil/20',
                      )}
                    />
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
