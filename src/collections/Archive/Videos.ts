import type { CollectionConfig } from 'payload'

import { adminGroups } from '@/admin/groups'
import { authenticated } from '@/access/authenticated'
import { licenseOptions } from '@/archive/licenses'
import { detectPlatform, platformOptions } from '@/archive/platforms'
import { visibleToPublic } from './Photos'
import { revalidateArchive, revalidateArchiveDelete } from './hooks'

/**
 * Videos from an edition. Hosted on YouTube / Vimeo / elsewhere and only linked here: the page
 * shows a poster and loads the player after a click (no third-party requests before that).
 */
export const Videos: CollectionConfig<'videos'> = {
  slug: 'videos',
  labels: { singular: 'Film z archiwum', plural: 'Filmy z archiwum' },
  access: {
    create: authenticated,
    delete: authenticated,
    read: visibleToPublic,
    update: authenticated,
  },
  admin: {
    group: adminGroups.media,
    useAsTitle: 'title',
    defaultColumns: ['title', 'season', 'platform', 'author', 'updatedAt'],
  },
  defaultSort: ['sortOrder', '-publishedAt'],
  fields: [
    { name: 'title', type: 'text', label: 'Tytuł', required: true, localized: true },
    {
      type: 'row',
      fields: [
        {
          name: 'url',
          type: 'text',
          label: 'Link do filmu',
          required: true,
          admin: { width: '70%', placeholder: 'https://youtu.be/…' },
        },
        {
          name: 'platform',
          type: 'select',
          label: 'Platforma',
          options: platformOptions,
          admin: { width: '30%', description: 'Rozpoznawana z linku.' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'season',
          type: 'relationship',
          relationTo: 'seasons',
          label: 'Edycja',
          required: true,
          index: true,
          admin: { width: '50%' },
        },
        {
          name: 'album',
          type: 'relationship',
          relationTo: 'albums',
          label: 'Album (opcjonalnie)',
          index: true,
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'author', type: 'relationship', relationTo: 'contributors', label: 'Autor', admin: { width: '50%' } },
        { name: 'license', type: 'select', label: 'Licencja', options: licenseOptions, admin: { width: '50%' } },
      ],
    },
    {
      name: 'poster',
      type: 'upload',
      relationTo: 'media',
      label: 'Kadr (plakat)',
      admin: { description: 'Puste przy YouTube = miniatura z YouTube.' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'duration',
          type: 'text',
          label: 'Długość',
          admin: { width: '30%', placeholder: '4:12' },
          validate: (v: unknown) =>
            !v || /^(\d+:)?\d{1,2}:\d{2}$/.test(String(v)) ? true : 'Format m:ss albo h:mm:ss',
        },
        {
          name: 'publishedAt',
          type: 'date',
          label: 'Data publikacji',
          admin: { width: '35%', date: { pickerAppearance: 'dayOnly', displayFormat: 'dd.MM.yyyy' } },
        },
        { name: 'sortOrder', type: 'number', label: 'Kolejność', defaultValue: 0, admin: { width: '35%' } },
      ],
    },
    { name: 'hidden', type: 'checkbox', label: 'Ukryj film', defaultValue: false, admin: { position: 'sidebar' } },
  ],
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data?.url) {
          const detected = detectPlatform(data.url)
          data.platform = detected && detected !== 'other' ? detected : data.platform || 'other'
        }
        return data
      },
    ],
    afterChange: [revalidateArchive],
    afterDelete: [revalidateArchiveDelete],
  },
}
