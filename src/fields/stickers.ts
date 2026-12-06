import type { Block, Field } from 'payload'

export const stickerPositionOptions = [
  { label: '↖ Górny lewy róg', value: 'top-left' },
  { label: '↗ Górny prawy róg', value: 'top-right' },
  { label: '↙ Dolny lewy róg', value: 'bottom-left' },
  { label: '↘ Dolny prawy róg', value: 'bottom-right' },
  { label: '← Lewa krawędź', value: 'left' },
  { label: '→ Prawa krawędź', value: 'right' },
] as const

export const stickerSizeOptions = [
  { label: 'S', value: 'sm' },
  { label: 'M', value: 'md' },
  { label: 'L', value: 'lg' },
] as const

/**
 * Up to three stickers slapped onto a section. Corners straddle the section's top/bottom
 * edge (half over the neighbouring section), side positions peek in from the page edge.
 */
export const stickersField: Field = {
  name: 'stickers',
  type: 'array',
  label: 'Stickery',
  labels: { singular: 'Sticker', plural: 'Stickery' },
  maxRows: 3,
  admin: {
    initCollapsed: true,
    description:
      'Naklej sticker na tę sekcję. Rogi wchodzą do połowy na sąsiednią sekcję, krawędzie wystają z boku strony.',
  },
  fields: [
    {
      name: 'sticker',
      type: 'upload',
      relationTo: 'stickers',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'position',
          type: 'select',
          label: 'Miejsce',
          required: true,
          defaultValue: 'bottom-right',
          options: [...stickerPositionOptions],
          admin: { width: '40%' },
        },
        {
          name: 'size',
          type: 'select',
          label: 'Rozmiar',
          required: true,
          defaultValue: 'md',
          options: [...stickerSizeOptions],
          admin: { width: '25%' },
        },
        {
          name: 'rotation',
          type: 'number',
          label: 'Obrót (°)',
          defaultValue: -8,
          min: -45,
          max: 45,
          admin: { width: '35%' },
        },
      ],
    },
  ],
}

/** Adds the sticker slot as the last field of a layout block. */
export const withStickers = (block: Block): Block => ({
  ...block,
  fields: [...block.fields, stickersField],
})
