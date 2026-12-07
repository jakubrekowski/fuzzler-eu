'use client'

import React from 'react'

import { useDictionary } from '@/i18n/client'

export const PageRange: React.FC<{
  className?: string
  collection?: 'posts'
  /** Overrides the noun after the total (e.g. a custom collection name). */
  collectionLabels?: {
    plural?: string
    singular?: string
  }
  currentPage?: number
  limit?: number
  totalDocs?: number
}> = (props) => {
  const { className, collection, collectionLabels, currentPage, limit, totalDocs } = props
  const t = useDictionary().pageRange

  let indexStart = (currentPage ? currentPage - 1 : 1) * (limit || 1) + 1
  if (totalDocs && indexStart > totalDocs) indexStart = 0

  let indexEnd = (currentPage || 1) * (limit || 1)
  if (totalDocs && indexEnd > totalDocs) indexEnd = totalDocs

  const noun = (n: number) => {
    if (collectionLabels) return (n > 1 ? collectionLabels.plural : collectionLabels.singular) ?? ''
    return collection === 'posts' ? t.postsNoun(n) : t.resultsNoun(n)
  }

  return (
    <div className={['meta', className].filter(Boolean).join(' ')}>
      {(typeof totalDocs === 'undefined' || totalDocs === 0) && t.noResults}
      {typeof totalDocs !== 'undefined' &&
        totalDocs > 0 &&
        t.range(`${indexStart}${indexStart > 0 ? `–${indexEnd}` : ''}`, totalDocs, noun(totalDocs))}
    </div>
  )
}
