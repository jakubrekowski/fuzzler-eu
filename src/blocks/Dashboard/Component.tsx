import React from 'react'
import type { DashboardBlock as DashboardBlockProps, Media } from '@/payload-types'
import { SectionHeader } from '@/components/SectionHeader'
import { HighlightedText } from '@/components/HighlightedText'
import * as LucideIcons from 'lucide-react'
import { MapPin } from 'lucide-react'
import Image from 'next/image'

type StatCard = DashboardBlockProps['stat1']

export const DashboardBlockComponent: React.FC<DashboardBlockProps> = (props) => {
  const {
    tagline,
    title,
    description,
    mainMedia,
    stat1,
    stat2,
    infoCard,
    features,
    featuresTagline,
    anchor,
  } = props

  const renderIcon = (iconName: string | null | undefined, size: number = 24) => {
    if (!iconName) return null
    const normalizedName = iconName
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join('')

    const IconComponent = (LucideIcons as any)[normalizedName] || (LucideIcons as any)[iconName]

    if (IconComponent) {
      return <IconComponent size={size} />
    }
    return <MapPin size={size} />
  }

  const stats = [stat1, stat2].filter(
    (stat): stat is NonNullable<StatCard> => Boolean(stat?.title || stat?.value),
  )

  const hasDojazd = Boolean(featuresTagline || (features && features.length > 0))

  return (
    <div className="container py-24" id={anchor || undefined}>
      {(tagline || title || description) && (
        <div className="mb-16">
          <SectionHeader
            tagline={tagline || undefined}
            title={title || ''}
            description={description || undefined}
          />
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-10 lg:gap-12">
        {/* Map — left column */}
        <div className="lg:flex-[3] relative rounded-2xl overflow-hidden bg-graphite min-h-[360px] lg:min-h-[480px]">
          {mainMedia?.type === 'map' && mainMedia.mapUrl ? (
            <iframe
              src={mainMedia.mapUrl}
              title={mainMedia.title || 'Mapa dojazdu'}
              className="absolute inset-0 w-full h-full border-0 grayscale invert contrast-[1.2] brightness-[0.8]"
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : mainMedia?.image ? (
            <Image
              src={(mainMedia.image as Media).url || ''}
              alt={mainMedia.title || ''}
              fill
              sizes="(max-width: 1023px) 100vw, 60vw"
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-graphite">
              <MapPin className="text-cream/10" size={96} />
            </div>
          )}

          {mainMedia?.title && (
            <div className="absolute top-4 left-4 rounded-full bg-graphite-dark px-3 py-1">
              <span className="text-[13px] font-bold uppercase tracking-[0.12em] text-cream">
                <HighlightedText>{mainMedia.title}</HighlightedText>
              </span>
            </div>
          )}
        </div>

        {/* Sidebar — plain typography, separated by hairlines (no stat cards / icon boxes) */}
        <div className="lg:flex-[2] flex flex-col gap-10 min-w-0">
          {stats.length > 0 && (
            <dl className="grid grid-cols-2 gap-6">
              {stats.map((stat, i) => (
                <div key={i} className="border-t border-white/15 pt-4">
                  <dt className="meta">
                    <HighlightedText>{stat.title}</HighlightedText>
                  </dt>
                  <dd className="mt-2 font-rajdhani text-4xl font-bold uppercase leading-none tracking-tight text-cream">
                    <HighlightedText>{stat.value}</HighlightedText>
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {infoCard?.title && (
            <div className="border-t border-white/15 pt-4">
              <h3 className="h-item">
                <HighlightedText>{infoCard.title}</HighlightedText>
              </h3>
              {infoCard.content && (
                <address className="mt-3 not-italic text-cream-dim leading-relaxed">
                  {infoCard.content.split('\n').map((line, i) => (
                    <p key={i}>
                      <HighlightedText>{line}</HighlightedText>
                    </p>
                  ))}
                </address>
              )}
            </div>
          )}

          {hasDojazd && (
            <div>
              {featuresTagline && (
                <h3 className="h-item mb-4 text-xl">
                  <HighlightedText>{featuresTagline}</HighlightedText>
                </h3>
              )}
              {features && features.length > 0 && (
                <ul className="divide-y divide-white/10 border-y border-white/10">
                  {features.map((feature, i) => (
                    <li key={feature.id ?? i} className="flex gap-4 py-4">
                      <span className="mt-0.5 shrink-0 text-orange">{renderIcon(feature.icon, 20)}</span>
                      <div className="min-w-0">
                        {feature.title && (
                          <p className="font-rajdhani text-lg font-bold uppercase leading-tight tracking-wide text-cream">
                            <HighlightedText>{feature.title}</HighlightedText>
                          </p>
                        )}
                        {feature.description && (
                          <p className="mt-1 text-cream-dim leading-relaxed">
                            <HighlightedText>{feature.description}</HighlightedText>
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
