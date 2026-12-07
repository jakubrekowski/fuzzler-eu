'use client'

import React from 'react'

import type { Header as HeaderType } from '@/payload-types'

import { ActionButton } from '@/components/ActionButton'
import { CMSLink } from '@/components/Link'
import Link from 'next/link'
import { Menu, SearchIcon, X } from 'lucide-react'
import { cn } from '@/utilities/ui'
import { ColorModeToggle } from '@/components/ColorModeToggle'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { useDictionary, useLocale } from '@/i18n/client'
import { routes } from '@/i18n/paths'

type HeaderNavProps = {
  data: HeaderType
  mobileOpen: boolean
  onMobileOpenChange: (open: boolean) => void
}

export const HeaderNav: React.FC<HeaderNavProps> = ({ data, mobileOpen, onMobileOpenChange }) => {
  const navItems = data?.navItems || []
  const cta = data?.cta
  const showCta = cta?.enabled !== false
  const locale = useLocale()
  const t = useDictionary()
  const defaultHeaderCtaLink = { type: 'custom' as const, url: '#zapis', label: t.header.signUp }

  return (
    <>
      <nav
        className="hidden md:flex items-center gap-1.5 font-semibold text-[15px] uppercase tracking-[0.08em] font-rajdhani"
        aria-label={t.header.mainMenu}
      >
        {navItems.map(({ link }, i) => {
          return (
            <CMSLink
              key={i}
              {...link}
              appearance="link"
              className="px-3.5 py-2 rounded-full text-cream-dim hover:text-cream hover:bg-veil/[0.06] transition-colors duration-200"
            />
          )
        })}
        <Link
          href={routes.search(locale)}
          className="ml-2 flex h-9 w-9 items-center justify-center rounded-full border border-veil/10 text-cream-dim hover:text-cream hover:border-cream-dim transition-colors duration-200"
        >
          <span className="sr-only">{t.common.search}</span>
          <SearchIcon className="h-4 w-4" />
        </Link>
        <LanguageSwitcher
          className="ml-2 h-9 gap-2.5 rounded-full border border-veil/10 px-3 text-[13px] tracking-[0.12em]"
        />
        <ColorModeToggle className="ml-2 flex h-9 w-9 items-center justify-center rounded-full border border-veil/10 text-cream-dim hover:text-cream hover:border-cream-dim transition-colors duration-200" />
        {showCta && (
          <ActionButton link={cta?.link ?? defaultHeaderCtaLink} className="ml-2" />
        )}
      </nav>

      <button
        type="button"
        className={cn(
          'md:hidden flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-veil/10 text-cream',
          'hover:bg-veil/[0.06] hover:border-cream-dim transition-colors duration-200',
        )}
        aria-expanded={mobileOpen}
        aria-controls="mobile-nav"
        aria-label={mobileOpen ? t.header.closeMenu : t.header.openMenu}
        onClick={() => onMobileOpenChange(!mobileOpen)}
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
    </>
  )
}
