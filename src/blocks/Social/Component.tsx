import React from 'react'
import type { SocialBlock as SocialBlockProps } from '@/payload-types'
import { HighlightedText } from '@/components/HighlightedText'
import { SectionHeader } from '@/components/SectionHeader'

// Brands whose official colour is black/near-black would vanish on the dark ground.
const DARK_BRANDS = new Set(['x', 'twitter', 'github', 'tiktok', 'threads', 'apple', 'vercel', 'notion'])

export const SocialBlockComponent: React.FC<SocialBlockProps> = (props) => {
  const { tagline, title, description, links, anchor } = props

  return (
    <div className="container py-16 md:py-20" id={anchor || undefined}>
      <SectionHeader
        tagline={tagline}
        title={title}
        description={description}
        className="mb-10 md:mb-12"
      />

      {/* Plain link columns that share the full width, however many links there are */}
      <ul className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]">
        {links?.map((link, index) => (
          <li key={index} className="fz-tag border-t border-veil/15">
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-11 items-center gap-4 py-6"
            >
              {/* Real brand mark: cream at rest, its own brand colour on hover */}
              <span className="relative size-7 shrink-0">
                <img
                  src={`https://cdn.simpleicons.org/${link.icon}/fdf9f3`}
                  alt=""
                  width={28}
                  height={28}
                  loading="lazy"
                  decoding="async"
                  className="fz-logo-ink absolute inset-0 size-7 object-contain transition-opacity duration-200 group-hover:opacity-0"
                />
                <img
                  src={`https://cdn.simpleicons.org/${link.icon}${DARK_BRANDS.has(link.icon.toLowerCase()) ? '/ff9a42' : ''}`}
                  alt=""
                  width={28}
                  height={28}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 size-7 object-contain opacity-0 transition-[opacity,transform] duration-200 group-hover:scale-110 group-hover:opacity-100"
                />
              </span>
              <span className="min-w-0">
                <span className="block font-rajdhani text-lg font-bold uppercase leading-tight tracking-wide text-cream transition-colors group-hover:text-orange">
                  <HighlightedText>{link.label}</HighlightedText>
                </span>
                {link.subtext && (
                  <span className="meta mt-0.5 block">
                    <HighlightedText>{link.subtext}</HighlightedText>
                  </span>
                )}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
