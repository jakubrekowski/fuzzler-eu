'use client'

import React from 'react'

import type { Header as HeaderType } from '@/payload-types'

import { ActionButton } from '@/components/ActionButton'
import { CMSLink } from '@/components/Link'
import Link from 'next/link'
import { ColorModeToggle } from '@/components/ColorModeToggle'
import { SearchIcon } from 'lucide-react'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { useDictionary, useLocale } from '@/i18n/client'
import { routes } from '@/i18n/paths'

type HeaderMobileMenuProps = {
  data: HeaderType
  onNavigate?: () => void
}

export const HeaderMobileMenu: React.FC<HeaderMobileMenuProps> = ({ data, onNavigate }) => {
  const navItems = data?.navItems || []
  const cta = data?.cta
  const showCta = cta?.enabled !== false
  const locale = useLocale()
  const t = useDictionary()
  const defaultHeaderCtaLink = { type: 'custom' as const, url: '#zapis', label: t.header.signUp }

  return (
    <nav
      className="md:hidden flex w-full min-w-0 max-w-full flex-col gap-1 overflow-x-hidden border-t border-veil/10 pt-4 pb-2 font-semibold text-[15px] uppercase tracking-[0.08em] font-rajdhani"
      aria-label={t.header.mainMenu}
    >
      {navItems.map(({ link }, i) => (
        <CMSLink
          key={i}
          {...link}
          appearance="inline"
          className="block w-full max-w-full min-w-0 px-3 py-3 text-left rounded-lg text-cream-dim hover:text-cream hover:bg-veil/[0.06] transition-colors duration-200"
          onClick={onNavigate}
        />
      ))}
      <div className="mt-2 flex flex-col gap-3 border-t border-veil/10 pt-4">
        <Link
          href={routes.search(locale)}
          className="flex items-center gap-3 px-3 py-3 rounded-lg text-cream-dim hover:text-cream hover:bg-veil/[0.06] transition-colors duration-200"
          onClick={onNavigate}
        >
          <SearchIcon className="h-4 w-4 shrink-0" />
          {t.common.search}
        </Link>
        <LanguageSwitcher
          className="gap-5 px-3 py-3"
          itemClassName="tracking-[0.12em]"
          onNavigate={onNavigate}
        />
        <ColorModeToggle
          withLabel
          className="flex items-center gap-3 px-3 py-3 rounded-lg text-left text-cream-dim hover:text-cream hover:bg-veil/[0.06] transition-colors duration-200 uppercase tracking-[0.08em]"
        />
        {showCta && (
          <ActionButton
            link={cta?.link ?? defaultHeaderCtaLink}
            className="w-full justify-center"
            onClick={onNavigate}
          />
        )}
      </div>
    </nav>
  )
}
