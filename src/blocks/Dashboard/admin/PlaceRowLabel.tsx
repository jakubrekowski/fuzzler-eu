'use client'
import { useRowLabel } from '@payloadcms/ui'

import { placeKindOptions } from '../mapFields'

type PlaceRow = { kind?: string | null; name?: string | null; lines?: { number?: string }[] | null }

export const PlaceRowLabel: React.FC = () => {
  const { data, rowNumber } = useRowLabel<PlaceRow>()
  const kind = placeKindOptions.find((o) => o.value === data?.kind)?.label
  const lines = data?.lines?.map((l) => l.number).filter(Boolean).join(', ')
  const name = data?.name || `Znacznik ${(rowNumber ?? 0) + 1}`

  return (
    <div>
      {kind ? `${kind}: ` : ''}
      <strong>{name}</strong>
      {lines ? ` (${lines})` : ''}
    </div>
  )
}
