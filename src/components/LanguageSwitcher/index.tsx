'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'

import { LOCALE_COOKIE, localeLabels, locales, type Locale } from '@/i18n/config'
import { useDictionary, useLocale, useLocaleAlternates } from '@/i18n/client'
import { getDictionary } from '@/i18n/dictionaries'
import { switchLocalePath } from '@/i18n/paths'
import { cn } from '@/utilities/ui'

const rememberLocale = (locale: Locale) => {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`
}

/**
 * PL / EN links to the current page in each language. Pages with localized slugs publish their
 * URLs via `SetLocaleAlternates`; other routes swap the locale prefix of the current path.
 */
export const LanguageSwitcher: React.FC<{
  className?: string
  itemClassName?: string
  onNavigate?: () => void
}> = ({ className, itemClassName, onNavigate }) => {
  const locale = useLocale()
  const t = useDictionary()
  const alternates = useLocaleAlternates()
  const pathname = usePathname() || `/${locale}`

  return (
    <div role="group" aria-label={t.language.label} className={cn('flex items-center', className)}>
      {locales.map((target) => {
        const isCurrent = target === locale
        const href = isCurrent ? pathname : (alternates?.[target] ?? switchLocalePath(pathname, target))
        const targetDictionary = getDictionary(target)
        return (
          <Link
            key={target}
            href={href}
            hrefLang={target}
            lang={target}
            aria-current={isCurrent ? 'true' : undefined}
            aria-label={isCurrent ? localeLabels[target] : targetDictionary.language.switchTo}
            title={localeLabels[target]}
            onClick={() => {
              rememberLocale(target)
              onNavigate?.()
            }}
            className={cn(
              'transition-colors duration-200',
              isCurrent ? 'text-cream' : 'text-cream-dim hover:text-orange',
              itemClassName,
            )}
          >
            {targetDictionary.language.short}
          </Link>
        )
      })}
    </div>
  )
}
