import React from 'react'

import { AnchorScroll } from '@/components/AnchorScroll'
import { HeaderThemeProvider } from './HeaderTheme'

export const Providers: React.FC<{
  children: React.ReactNode
}> = ({ children }) => {
  return (
    <HeaderThemeProvider>
      <AnchorScroll />
      {children}
    </HeaderThemeProvider>
  )
}
