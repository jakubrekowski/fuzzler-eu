'use client'

import React, { useState } from 'react'

import { mosaic, type MosaicShape } from '../mosaic'

export type MosaicItem = {
  id: string
  shape: MosaicShape
  /** Filters the item belongs to, besides `all`. */
  kinds: string[]
  node: React.ReactNode
}

type Filter = { id: string; label: string; n: number }

/** Albums and films of an edition. Each filter gets its own mosaic, so none leaves holes. */
export const AlbumMosaic: React.FC<{ items: MosaicItem[]; filters: Filter[]; label: string }> = ({
  items,
  filters,
  label,
}) => {
  const [filter, setFilter] = useState('all')
  const shown = filter === 'all' ? items : items.filter((item) => item.kinds.includes(filter))

  return (
    <>
      {filters.length > 0 && (
        <div aria-label={label} className="ak-tabs" role="group">
          {filters.map((f) => (
            <button aria-pressed={f.id === filter} key={f.id} onClick={() => setFilter(f.id)} type="button">
              {f.label} <span>{f.n}</span>
            </button>
          ))}
        </div>
      )}
      <ul className="ak-board">
        {mosaic(shown.map((item) => item.shape)).map(({ index, span, rows, narrowSpan, narrowRows }) => (
          <li
            className={[
              shown[index].shape === 'video' && 'ak-film',
              shown[index].shape === 'video' && rows === 2 && 'ak-film--big',
              shown[index].shape === 'video' && narrowRows === 2 && 'ak-film--narrow-big',
            ]
              .filter(Boolean)
              .join(' ')}
            key={shown[index].id}
            style={
              { '--c': span, '--r': rows, '--nc': narrowSpan, '--nr': narrowRows } as React.CSSProperties
            }
          >
            {shown[index].node}
          </li>
        ))}
      </ul>
    </>
  )
}
