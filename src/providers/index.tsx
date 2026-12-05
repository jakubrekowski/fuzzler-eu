import React from 'react'

import { AnchorScroll } from '@/components/AnchorScroll'
import type { SiteThemeId } from '@/themes/registry'
import { HeaderThemeProvider } from './HeaderTheme'
import { SiteThemeProvider } from './SiteTheme'

export const Providers: React.FC<{
  children: React.ReactNode
  themeId: SiteThemeId
}> = ({ children, themeId }) => {
  return (
    <SiteThemeProvider themeId={themeId}>
      <HeaderThemeProvider>
        <AnchorScroll />
        {children}
      </HeaderThemeProvider>
    </SiteThemeProvider>
  )
}
