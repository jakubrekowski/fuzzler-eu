import React from 'react'
import type { SocialBlock as SocialBlockProps } from '@/payload-types'
import { cn } from '@/utilities/ui'
import { HighlightedText } from '@/components/HighlightedText'

export const SocialBlockComponent: React.FC<SocialBlockProps> = (props) => {
  const { tagline, title, description, links, anchor } = props

  const colorVariants = {
    purple: 'bg-gradient-to-b from-[#4B0082]/30 to-[#4B0082]/5 border-[#4B0082]/50',
    orange: 'bg-gradient-to-b from-[#FF9A42]/30 to-[#F84949]/10 border-[#FF9A42]/50',
    green: 'bg-gradient-to-b from-[#79E69C]/20 to-[#79E69C]/5 border-[#79E69C]/45',
    red: 'bg-gradient-to-b from-[#F84949]/30 to-[#F84949]/10 border-[#F84949]/50',
    graphite: 'bg-zinc-900/50 border-white/10 hover:border-white/20',
  }

  const iconColors = {
    purple: '#FF9A42', // Orange icon on purple
    orange: '#FFFFFF', // White icon on orange
    green: '#79E69C', // Green icon on green
    red: '#FFFFFF', // White icon on red
    graphite: '#FF9A42', // Orange icon on graphite
  }

  return (
    <div className="container py-24" id={anchor || undefined}>
      <div className="max-w-4xl mx-auto text-center mb-16">
        {tagline && (
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#ff9000] mb-4">
            <HighlightedText>{tagline}</HighlightedText>
          </p>
        )}
        <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tight font-rajdhani leading-none mb-6">
          <HighlightedText>{title}</HighlightedText>
        </h2>
        {description && (
          <p className="text-zinc-400 text-lg md:text-xl font-medium leading-relaxed">
            <HighlightedText>{description}</HighlightedText>
          </p>
        )}
      </div>

      <div className="flex flex-wrap justify-center gap-2 md:gap-3 max-w-6xl mx-auto">
        {links?.map((link, index) => {
          const colorKey = (link.color as keyof typeof colorVariants) || 'graphite'
          const iconColor = iconColors[colorKey].replace('#', '')
          
          return (
            <a
              key={index}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 md:px-4 md:py-3 rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-orange/5',
                colorVariants[colorKey]
              )}
            >
              <div className="w-8 h-8 md:w-9 md:h-9 rounded-xl bg-black/40 border border-white/5 flex items-center justify-center p-1.5 shrink-0">
                <img
                  src={`https://cdn.simpleicons.org/${link.icon}/${iconColor}`}
                  alt=""
                  width={24}
                  height={24}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="text-left">
                <div className="font-bold text-sm md:text-base uppercase tracking-wider text-white leading-tight">
                  <HighlightedText>{link.label}</HighlightedText>
                </div>
                {link.subtext && (
                  <div className="font-mono text-[9px] md:text-[10px] uppercase tracking-[0.15em] text-zinc-500 mt-0.5 font-bold">
                    <HighlightedText>{link.subtext}</HighlightedText>
                  </div>
                )}
              </div>
            </a>
          )
        })}
      </div>
    </div>
  )
}
