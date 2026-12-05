import React from 'react'

import type { CallToActionBlock as CTABlockProps } from '@/payload-types'

import RichText from '@/components/RichText'
import { CMSLink } from '@/components/Link'

/** Same treatment as the event banner: a full-bleed orange gradient band, not a card. */
export const CallToActionBlock: React.FC<CTABlockProps> = ({ links, richText }) => {
  return (
    <section
      className="relative w-full overflow-hidden"
      style={{
        background:
          'radial-gradient(45% 140% at 0% 100%, rgba(75,0,130,0.45), transparent 60%), radial-gradient(35% 120% at 100% 0%, rgba(248,73,73,0.4), transparent 70%), linear-gradient(180deg, #ff9a42, #e07a28)',
      }}
    >
      <div className="container flex flex-col gap-8 py-16 md:py-20 lg:flex-row lg:items-center lg:justify-between">
        {richText && (
          <div className="max-w-[46ch]">
            <RichText
              className="mb-0 text-graphite-dark [&_h1]:text-graphite-dark [&_h2]:text-graphite-dark [&_h3]:text-graphite-dark [&_p]:text-graphite-dark/80 [&_h1]:uppercase [&_h2]:uppercase [&_strong]:font-bold"
              data={richText}
              enableGutter={false}
            />
          </div>
        )}

        {(links || []).length > 0 && (
          <div className="flex shrink-0 flex-wrap gap-3">
            {(links || []).map(({ link }, i) => (
              <CMSLink
                key={i}
                {...link}
                appearance={link.appearance === 'outline' ? 'outline' : 'secondary'}
                size="lg"
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
