import type { GlobalConfig } from 'payload'

import { adminGroups } from '@/admin/groups'
import { link } from '@/fields/link'
import { revalidateFooter } from './hooks/revalidateFooter'

export const Footer: GlobalConfig = {
  slug: 'footer',
  access: {
    read: () => true,
  },
  admin: {
    group: adminGroups.layout,
  },
  fields: [
    {
      name: 'logoType',
      type: 'select',
      defaultValue: 'text',
      options: [
        { label: 'Text', value: 'text' },
        { label: 'Media', value: 'media' },
      ],
    },
    {
      name: 'logoText',
      type: 'text',
      localized: true,
      admin: {
        condition: (_, { logoType } = {}) => logoType === 'text',
      },
    },
    {
      name: 'logoMedia',
      type: 'upload',
      relationTo: 'media',
      admin: {
        condition: (_, { logoType } = {}) => logoType === 'media',
      },
    },
    {
      name: 'logoSubtext',
      type: 'text',
      localized: true,
      admin: {
        description: 'Small text next to the mark (e.g. FUZZLER EDYCJA 2026)',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
    },
    {
      name: 'columns',
      type: 'array',
      localized: true,
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
        },
        {
          name: 'navItems',
          type: 'array',
          fields: [
            link({
              appearances: false,
            }),
          ],
          admin: {
            initCollapsed: true,
            components: {
              RowLabel: '@/Footer/RowLabel#RowLabel',
            },
          },
        },
      ],
      maxRows: 3,
    },
    {
      name: 'socialLinks',
      type: 'array',
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
          localized: true,
        },
        {
          name: 'icon',
          type: 'text',
          admin: {
            description: 'Simple Icons name (e.g. telegram, x, instagram)',
          },
        },
        link({
          appearances: false,
        }),
      ],
    },
    {
      name: 'copyright',
      type: 'text',
      localized: true,
    },
    {
      name: 'creditNote',
      type: 'text',
      localized: true,
    },
  ],
  hooks: {
    afterChange: [revalidateFooter],
  },
}
