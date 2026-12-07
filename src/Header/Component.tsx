import { HeaderClient } from './Component.client'
import { getCachedGlobal } from '@/utilities/getGlobals'
import React from 'react'
import { getRequestLocale } from '@/i18n/server'

export async function Header() {
  const headerData = await getCachedGlobal('header', 1, getRequestLocale())()

  return <HeaderClient data={headerData} />
}
