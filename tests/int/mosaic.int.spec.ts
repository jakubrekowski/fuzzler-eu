import { describe, expect, it } from 'vitest'

import { mosaic, MOSAIC_COLUMNS, type MosaicShape } from '@/archive/mosaic'

/** Places tiles like CSS grid with `grid-auto-flow: dense` and counts the empty cells. */
const holes = (tiles: { c: number; r: number }[]) => {
  const grid: boolean[][] = []
  const row = (y: number) => (grid[y] ??= Array(MOSAIC_COLUMNS).fill(false))
  for (const { c, r } of tiles) {
    search: for (let y = 0; ; y++) {
      for (let x = 0; x + c <= MOSAIC_COLUMNS; x++) {
        let free = true
        for (let dy = 0; dy < r; dy++) for (let dx = 0; dx < c; dx++) if (row(y + dy)[x + dx]) free = false
        if (!free) continue
        for (let dy = 0; dy < r; dy++) row(y + dy).fill(true, x, x + c)
        break search
      }
    }
  }
  return grid.flat().filter((cell) => !cell).length
}

const shapes = (albums: number, videos: number): MosaicShape[] => [
  ...Array<MosaicShape>(albums).fill('album'),
  ...Array<MosaicShape>(videos).fill('video'),
]

describe('album mosaic', () => {
  it('shows every item once and fills the board', () => {
    for (let a = 0; a <= 14; a++) {
      for (let v = 0; v <= 12; v++) {
        if (a + v === 0) continue
        const tiles = mosaic(shapes(a, v))
        expect(tiles.map((t) => t.index).sort((x, y) => x - y)).toEqual([...Array(a + v).keys()])

        // One or two piles, or a single film, are too little for a row.
        const tooFew = v === 0 ? a < 3 : a === 0 && v === 1
        if (!tooFew) expect(holes(tiles.map((t) => ({ c: t.span, r: t.rows }))), `${a}+${v}`).toBe(0)

        // Two columns: at most the place of one pile is left.
        const left = holes(tiles.map((t) => ({ c: t.narrowSpan, r: t.narrowRows })))
        expect(left, `narrow ${a}+${v}`).toBeLessThanOrEqual(MOSAIC_COLUMNS)
      }
    }
  })
})
