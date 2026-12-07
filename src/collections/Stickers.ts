import type { CollectionConfig } from 'payload'

import { adminGroups } from '@/admin/groups'
import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { revalidateMedia, revalidateMediaDelete } from '../hooks/revalidateMedia'
import { uploadCacheHeaders, uploadDir } from '../utilities/storageDir'

/**
 * Telegram-style stickers: transparent PNG/WebP/GIF or looping WebM (video stickers).
 * Kept apart from `media` so files stay untouched (no resizing, no WebP conversion),
 * which matters for alpha video and for crisp 512px originals.
 */
export const Stickers: CollectionConfig = {
  slug: 'stickers',
  labels: {
    singular: 'Sticker',
    plural: 'Stickery',
  },
  admin: {
    group: adminGroups.media,
    useAsTitle: 'name',
    defaultColumns: ['filename', 'name', 'pack', 'outline'],
    description:
      'Naklejki w stylu Telegrama, które można przykleić do bloków i hero. Najlepiej 512×512 z przezroczystym tłem (PNG/WebP) albo WebM z kanałem alfa.',
  },
  hooks: {
    afterChange: [revalidateMedia],
    afterDelete: [revalidateMediaDelete],
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Nazwa',
      required: true,
      admin: {
        description: 'Tylko dla panelu (np. „Ryś z aureolą”). Stickery są dekoracją, czytniki ekranu je pomijają.',
      },
    },
    {
      name: 'outline',
      type: 'checkbox',
      label: 'Dodaj biały obrys (die-cut)',
      defaultValue: true,
      admin: {
        description: 'Wyłącz, jeśli plik ma już własny biały obrys.',
      },
    },
    {
      name: 'pack',
      type: 'text',
      label: 'Paczka Telegram',
      admin: {
        description: 'Opcjonalnie: nazwa paczki, z której pochodzi sticker.',
      },
    },
  ],
  upload: {
    staticDir: uploadDir('stickers'),
    modifyResponseHeaders: uploadCacheHeaders,
    mimeTypes: ['image/png', 'image/webp', 'image/gif', 'video/webm'],
    adminThumbnail: ({ doc }) =>
      typeof doc?.mimeType === 'string' && doc.mimeType.startsWith('image/')
        ? (doc.url as string)
        : null,
  },
}
