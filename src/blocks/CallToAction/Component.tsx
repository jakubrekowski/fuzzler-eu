import React from 'react'

import type { CallToActionBlock as CTABlockProps } from '@/payload-types'

import RichText from '@/components/RichText'
import { CMSLink } from '@/components/Link'

/** Same treatment as the event banner: a full-bleed brand band (theme --panel-bg), not a card. */
export const CallToActionBlock: React.FC<CTABlockProps> = ({ links, richText }) => {
  return (
    <section
      className="relative w-full overflow-hidden"
      style={{ background: 'var(--panel-bg)' }}
    >
      <div className="container flex flex-col gap-8 py-16 md:py-20 lg:flex-row lg:items-center lg:justify-between">
        {richText && (
          <div className="max-w-[46ch]">
            <RichText
              className="mb-0 text-panel-ink [&_h1]:text-panel-ink [&_h2]:text-panel-ink [&_h3]:text-panel-ink [&_p]:text-panel-ink/80 [&_h1]:uppercase [&_h2]:uppercase [&_strong]:font-bold"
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
                className={
                  link.appearance === 'outline'
                    ? 'border-panel-ink/30 text-panel-ink hover:border-panel-ink/60 hover:bg-panel-ink/10'
                    : undefined
                }
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
