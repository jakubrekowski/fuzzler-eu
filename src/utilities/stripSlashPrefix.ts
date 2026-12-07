import { stripDecorations } from '@/components/HighlightedText'

/** @deprecated HighlightedText strips decorations itself; kept for plain-string call sites. */
export const stripSlashPrefix = (text?: string | null): string => stripDecorations(text ?? '')
