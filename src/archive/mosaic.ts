/**
 * Mosaic of the album board. A pile is upright and a film lies flat, half as tall, so films are
 * shown two in a stack (as tall as a pile) or one big film two columns wide. Every row then has
 * full height, and rows of 3, 4 or 5 columns together fill the board without holes.
 *
 * The grid has 60 columns, which divide by 3, 4 and 5; narrow screens always have two columns.
 */
export const MOSAIC_COLUMNS = 60

export type MosaicShape = 'album' | 'video'

export type MosaicTile = {
  /** Position in the input list. */
  index: number
  /** Grid columns / rows taken on a wide screen. */
  span: number
  rows: 1 | 2
  /** The same on a narrow one. */
  narrowSpan: number
  narrowRows: 1 | 2
}

export const mosaic = (shapes: MosaicShape[]): MosaicTile[] => {
  const albums = shapes.flatMap((s, i) => (s === 'album' ? [i] : []))
  const videos = shapes.flatMap((s, i) => (s === 'video' ? [i] : []))

  // Width in columns when the first `big` films are big and the rest are stacked in pairs.
  const units = (big: number) => albums.length + 2 * big + (videos.length - big) / 2

  // An odd film is always big. Too little for a whole row: two more films grow.
  let big = videos.length % 2
  while (units(big) < 3 && big + 2 <= videos.length) big += 2
  // Two columns need an even width; a stack turned into two big films changes it by three.
  const narrowBig = units(big) % 2 && big + 2 <= videos.length ? big + 2 : big

  const total = units(big)
  const rowCount = Math.max(1, Math.round(total / 4))
  const bigs = videos.slice(0, big)
  const small = videos.slice(big)
  const tiles: MosaicTile[] = []
  const place = (index: number, columns: number, isBig: boolean) => {
    const video = shapes[index] === 'video'
    const narrowIsBig = video && videos.indexOf(index) < narrowBig
    tiles.push({
      index,
      span: (MOSAIC_COLUMNS / columns) * (isBig ? 2 : 1),
      rows: video && !isBig ? 1 : 2,
      narrowSpan: narrowIsBig ? MOSAIC_COLUMNS : MOSAIC_COLUMNS / 2,
      narrowRows: video && !narrowIsBig ? 1 : 2,
    })
  }

  for (let row = 0; row < rowCount; row++) {
    const rowsLeft = rowCount - row
    const width = Math.floor(total / rowCount) + (row < total % rowCount ? 1 : 0)
    const columns = Math.max(total < 3 ? 4 : 3, width)
    // Big films close the board; stacks are spread over the rows and stand after the piles.
    const rowBigs = rowsLeft === 1 ? bigs : []
    const free = width - 2 * rowBigs.length
    const stacks = Math.min(free, Math.max(Math.ceil(small.length / 2 / rowsLeft), free - albums.length))
    for (const i of albums.splice(0, free - stacks)) place(i, columns, false)
    for (const i of rowBigs) place(i, columns, true)
    // Upper films of the stacks first, then the lower ones: that is how the grid fills the row.
    for (const i of small.splice(0, 2 * stacks)) place(i, columns, false)
  }
  return tiles
}
