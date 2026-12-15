import React from 'react'

import type { CrewListBlock as CrewListBlockProps, Media } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { Media as MediaComponent } from '@/components/Media'
import { HighlightedText } from '@/components/HighlightedText'
import { SectionHeader } from '@/components/SectionHeader'
import { cn } from '@/utilities/ui'

type CrewMember = NonNullable<CrewListBlockProps['members']>[number]

// The editor-chosen accent only tints the role label — one button style for everyone.
const roleColor: Record<string, string> = {
  orange: 'text-orange',
  green: 'text-green',
  white: 'text-cream',
  purple: 'text-purple-400 light:text-purple-700',
}

const CrewMemberCard: React.FC<{ member: CrewMember }> = ({ member }) => {
  const { photo, name, role, accentColor, description, note, button } = member
  const photoResource = photo && typeof photo === 'object' ? (photo as Media) : null

  return (
    <article className="fz-member flex flex-col border-t border-veil/15 pt-6">
      <div className="flex items-center gap-5">
        <div className="fz-photo relative size-20 shrink-0 overflow-hidden rounded-2xl bg-graphite">
          {photoResource && (
            <MediaComponent resource={photoResource} fill size="80px" imgClassName="object-cover" />
          )}
        </div>
        <div className="min-w-0">
          {name && (
            <h3 className="h-item text-[1.75rem]">
              <HighlightedText>{name}</HighlightedText>
            </h3>
          )}
          {role && (
            <p className={cn('meta mt-1', roleColor[accentColor ?? 'orange'] ?? 'text-orange')}>
              <HighlightedText>{role}</HighlightedText>
            </p>
          )}
        </div>
      </div>

      {description && (
        <p className="mt-5 flex-1 text-[17px] leading-relaxed text-cream-dim">
          <HighlightedText>{description}</HighlightedText>
        </p>
      )}

      {note && (
        <p className="mt-3 text-sm leading-snug text-cream-dim/70">
          <HighlightedText>{note}</HighlightedText>
        </p>
      )}

      {button?.label && (
        <div className="mt-5">
          {(() => {
            const { label, appearance, ...linkProps } = button
            return (
              <CMSLink
                {...linkProps}
                appearance={appearance === 'outline' ? 'outline' : 'default'}
                size="sm"
                label={label}
              />
            )
          })()}
        </div>
      )}
    </article>
  )
}

export const CrewListBlockComponent: React.FC<
  CrewListBlockProps & { disableInnerContainer?: boolean }
> = ({ tagline, title, description, members, anchor }) => {
  return (
    <div className="container py-24" id={anchor || undefined}>
      {(tagline || title || description) && (
        <SectionHeader tagline={tagline} title={title || ''} description={description} />
      )}

      <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
        {members?.map((member, index) => (
          <CrewMemberCard key={member.id ?? index} member={member} />
        ))}
      </div>
    </div>
  )
}
