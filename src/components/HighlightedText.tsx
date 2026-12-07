import React from 'react'
import { cn } from '@/utilities/ui'

export const HIGHLIGHT_REGEX = /(\[\[.*?\]\])/g

export function isHighlightedPart(part: string): boolean {
  return part.startsWith('[[') && part.endsWith(']]')
}

// Decorative glyphs editors tend to type into CMS fields: arrows, stars, sparkles, ticks, bullets.
const DECORATIVE_GLYPHS = /[★☆✦✧✩✪✫✬✭✮✯✰✓✔✗✘→←↑↓↗↘↙↖⇢⇒⟶⟵➜➔➝➞➤▸▶►◂◀◆◇•]/gu
// Emoji (but keep ©, ®, ™ which are also "pictographic").
const EMOJI = /(?![©®™])\p{Extended_Pictographic}\uFE0F?/gu

/**
 * The site renders CMS text without decorations: no leading "// " code-comment labels,
 * no unicode arrows/stars/bullets and no emoji. Structure comes from typography instead.
 */
export function stripDecorations(text: string): string {
  return text
    .replace(/^\s*\/\/\s*/, '')
    .replace(DECORATIVE_GLYPHS, '')
    .replace(EMOJI, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

export function parseHighlightedText(
  text: string,
  highlightClassName = 'text-orange fz-hl',
): React.ReactNode[] {
  if (!text) return []

  const parts = stripDecorations(text).split(HIGHLIGHT_REGEX)

  return parts.map((part, i) => {
    if (isHighlightedPart(part)) {
      return (
        <span key={i} className={highlightClassName}>
          {part.slice(2, -2)}
        </span>
      )
    }
    return part
  })
}

type HighlightedTextProps = {
  children?: string | null
  className?: string
  highlightClassName?: string
  as?: 'span' | 'p' | 'fragment'
}

export const HighlightedText: React.FC<HighlightedTextProps> = ({
  children,
  className,
  highlightClassName,
  as = 'fragment',
}) => {
  if (!children) return null

  const content = parseHighlightedText(children, highlightClassName)

  if (as === 'fragment') {
    return <>{content}</>
  }

  const Tag = as
  return <Tag className={className}>{content}</Tag>
}
