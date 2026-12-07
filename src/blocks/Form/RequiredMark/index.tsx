'use client'

import React from 'react'

import { useDictionary } from '@/i18n/client'

/** Screen-reader text after the `*` of a required field. */
export const RequiredHint: React.FC = () => (
  <span className="sr-only">({useDictionary().form.requiredHint})</span>
)
