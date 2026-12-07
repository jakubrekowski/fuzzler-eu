import type { CollectionConfig } from 'payload'

import { adminGroups } from '@/admin/groups'
import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { revalidateMedia, revalidateMediaDelete } from '../hooks/revalidateMedia'
import { uploadCacheHeaders, uploadDir } from '../utilities/storageDir'

// Stored images are WebP: the original (capped at 2560px) and each size except `og`. Pages pick the
// best-fitting size through `srcset` (components/Media/ImageMedia), so images are never
// re-encoded per request.
const webp = { format: 'webp', options: { quality: 80 } } as const

export const Media: CollectionConfig = {
  slug: 'media',
  folders: true,
  admin: {
    group: adminGroups.media,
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
      name: 'alt',
      type: 'text',
      localized: true,
      //required: true,
    },
    {
      name: 'caption',
      type: 'richText',
      localized: true,
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [...rootFeatures, FixedToolbarFeature(), InlineToolbarFeature()]
        },
      }),
    },
  ],
  upload: {
    staticDir: uploadDir('media'),
    modifyResponseHeaders: uploadCacheHeaders,
    adminThumbnail: 'thumbnail',
    focalPoint: true,
    formatOptions: webp,
    resizeOptions: { width: 2560, height: 2560, fit: 'inside', withoutEnlargement: true },
    imageSizes: [
      {
        name: 'thumbnail',
        width: 300,
        formatOptions: webp,
      },
      {
        name: 'square',
        width: 500,
        height: 500,
        formatOptions: webp,
      },
      {
        name: 'small',
        width: 600,
        formatOptions: webp,
      },
      {
        name: 'medium',
        width: 900,
        formatOptions: webp,
      },
      {
        name: 'large',
        width: 1400,
        formatOptions: webp,
      },
      {
        name: 'xlarge',
        width: 1920,
        formatOptions: webp,
      },
      {
        name: 'og',
        width: 1200,
        height: 630,
        crop: 'center',
        // Link previews: JPEG is the one format every crawler (and next/og) reads.
        formatOptions: { format: 'jpeg', options: { quality: 82, mozjpeg: true } },
      },
    ],
  },
}
