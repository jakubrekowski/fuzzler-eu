import React from 'react'

import type { Media, RecommendedOrganizationsBlock } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { Media as MediaComponent } from '@/components/Media'
import { SectionHeader } from '@/components/SectionHeader'
import { HighlightedText } from '@/components/HighlightedText'

/**
 * Every organisation visible at once — no auto-rotating carousel, timers or dots.
 * Each row: picture left, name + description + link right, rows split by hairlines.
 */
export const RecommendedOrganizationsBlockComponent: React.FC<
  RecommendedOrganizationsBlock & { disableInnerContainer?: boolean }
> = ({ anchor, tagline, title, description, organizations }) => {
  const items = organizations ?? []
  if (items.length === 0) return null

  return (
    <section className="container py-24" id={anchor || undefined}>
      <SectionHeader tagline={tagline} title={title} description={description} />

      <ul className="fz-orgs divide-y divide-veil/10 border-y border-veil/10">
        {items.map((organization, index) => {
          const image =
            typeof organization.image === 'object' ? (organization.image as Media) : null
          const { label: linkLabel, ...linkProps } = organization.link ?? { label: '' }
          const hasLink = Boolean(organization.link?.url)

          return (
            <li
              key={organization.id ?? index}
              className="fz-org group grid gap-6 py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-10"
            >
              <div className="fz-photo relative aspect-video overflow-hidden rounded-2xl bg-graphite">
                {image && (
                  <MediaComponent
                    resource={image}
                    fill
                    size="(max-width: 767px) 100vw, 420px"
                    imgClassName="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                )}
              </div>

              <div className="flex flex-col justify-center">
                <h3 className="h-item text-3xl sm:text-4xl">
                  <HighlightedText>{organization.name}</HighlightedText>
                </h3>
                <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-cream-dim">
                  <HighlightedText>{organization.description}</HighlightedText>
                </p>
                {hasLink && (
                  <div className="mt-6">
                    <CMSLink
                      {...linkProps}
                      type="custom"
                      appearance="outline"
                      size="sm"
                      label={linkLabel}
                    />
                  </div>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
