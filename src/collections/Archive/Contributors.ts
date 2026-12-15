import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'

import { adminGroups } from '@/admin/groups'
import { anyone } from '@/access/anyone'
import { authenticated } from '@/access/authenticated'
import { licenseOptions } from '@/archive/licenses'
import { platformOptions } from '@/archive/platforms'
import { revalidateArchive } from './hooks'

/**
 * Authors of archive photos and videos. A separate document because the same people come back
 * every edition: their nick and default licence are set once, and photos/albums only point here.
 */
export const Contributors: CollectionConfig<'contributors'> = {
  slug: 'contributors',
  labels: { singular: 'Autor', plural: 'Autorzy' },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    group: adminGroups.media,
    useAsTitle: 'name',
    defaultColumns: ['name', 'defaultLicense', 'updatedAt'],
    description: 'Autorzy zdjęć i filmów w archiwum edycji.',
  },
  defaultPopulate: { name: true, slug: true, links: true, defaultLicense: true },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Nick / podpis',
      required: true,
      admin: { description: 'Tak podpisujemy zdjęcia, np. „req” albo „D. Muth”.' },
    },
    {
      name: 'defaultLicense',
      type: 'select',
      label: 'Domyślna licencja',
      options: licenseOptions,
      admin: {
        description: 'Dla albumów tego autora, w których nie wybrano licencji.',
      },
    },
    {
      name: 'links',
      type: 'array',
      label: 'Linki',
      labels: { singular: 'Link', plural: 'Linki' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'platform', type: 'select', options: platformOptions, admin: { width: '30%' } },
            { name: 'url', type: 'text', required: true, admin: { width: '70%' } },
          ],
        },
      ],
    },
    {
      name: 'note',
      type: 'textarea',
      label: 'Notatka redakcji',
      access: { read: ({ req: { user } }) => Boolean(user) },
      admin: { description: 'Niepubliczna: zgody, kontakt, ustalenia.' },
    },
    slugField({ useAsSlug: 'name', position: undefined }),
  ],
  hooks: {
    afterChange: [revalidateArchive],
  },
}
