import type { Field } from 'payload'

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { linkGroup } from '@/fields/linkGroup'
import { stickersField } from '@/fields/stickers'

export const hero: Field = {
  name: 'hero',
  type: 'group',
  // Each language has its own hero (copy it across with "Copy to locale").
  localized: true,
  fields: [
    {
      name: 'type',
      type: 'select',
      defaultValue: 'lowImpact',
      label: 'Type',
      options: [
        {
          label: 'None',
          value: 'none',
        },
        {
          label: 'High Impact',
          value: 'highImpact',
        },
        {
          label: 'Medium Impact',
          value: 'mediumImpact',
        },
        {
          label: 'Low Impact',
          value: 'lowImpact',
        },
        {
          label: 'SubPage Hero',
          value: 'subPage',
        },
        {
          label: 'Home Hero',
          value: 'home',
        },
        {
          label: 'Archiwum (nagłówek)',
          value: 'archive',
        },
      ],
      required: true,
    },
    {
      name: 'eyebrow',
      type: 'text',
      admin: {
        condition: (_, { type } = {}) => ['home', 'subPage'].includes(type),
      },
    },
    {
      name: 'titleType',
      type: 'select',
      defaultValue: 'text',
      options: [
        { label: 'Text', value: 'text' },
        { label: 'Media', value: 'media' },
      ],
      admin: {
        condition: (_, { type } = {}) => type === 'home',
      },
    },
    {
      name: 'homeTitle',
      type: 'text',
      admin: {
        condition: (_, { type, titleType } = {}) => type === 'home' && titleType === 'text',
      },
    },
    {
      name: 'titleMedia',
      type: 'upload',
      relationTo: 'media',
      admin: {
        condition: (_, { type, titleType } = {}) => type === 'home' && titleType === 'media',
      },
    },
    {
      name: 'meta',
      type: 'array',
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
        },
      ],
      admin: {
        condition: (_, { type } = {}) => type === 'home',
      },
    },
    {
      name: 'archive',
      type: 'group',
      label: 'Nagłówek archiwum',
      admin: {
        condition: (_, { type } = {}) => type === 'archive',
      },
      fields: [
        {
          name: 'label',
          type: 'text',
          label: 'Etykieta (dymo)',
          admin: { placeholder: 'Archiwum Fuzzlera' },
        },
        {
          type: 'row',
          fields: [
            { name: 'title', type: 'text', label: 'Tytuł', required: true, admin: { width: '60%' } },
            {
              name: 'accent',
              type: 'text',
              label: 'Dopisek w kolorze pieczątki',
              admin: { width: '40%', placeholder: 'Fuzzlera' },
            },
          ],
        },
        { name: 'note', type: 'textarea', label: 'Karteczka' },
        {
          name: 'showEditions',
          type: 'checkbox',
          label: 'Zakładki z edycjami',
          defaultValue: true,
          admin: { description: 'Linki do stron edycji z tej samej grupy stron.' },
        },
      ],
    },
    {
      name: 'richText',
      type: 'richText',
      admin: {
        condition: (_, { type } = {}) => type !== 'archive',
      },
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [
            ...rootFeatures,
            HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
            FixedToolbarFeature(),
            InlineToolbarFeature(),
          ]
        },
      }),
      label: false,
    },
    {
      name: 'stats',
      type: 'array',
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
        },
        {
          name: 'value',
          type: 'text',
          required: true,
        },
        {
          name: 'suffix',
          type: 'text',
        },
      ],
      admin: {
        condition: (_, { type } = {}) => type === 'home',
      },
    },
    linkGroup({
      overrides: {
        maxRows: 2,
        admin: {
          condition: (_, { type } = {}) => type !== 'archive',
        },
      },
    }),
    {
      name: 'homeArt',
      type: 'group',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          name: 'tags',
          type: 'array',
          maxRows: 3,
          fields: [
            {
              name: 'label',
              type: 'text',
              required: true,
            },
            {
              name: 'color',
              type: 'select',
              options: [
                { label: 'Green', value: 'green' },
                { label: 'Orange', value: 'orange' },
                { label: 'White', value: 'white' },
              ],
            },
            {
              name: 'rotation',
              type: 'number',
            },
          ],
        },
      ],
      admin: {
        condition: (_, { type } = {}) => type === 'home',
      },
    },
    {
      name: 'media',
      type: 'upload',
      admin: {
        condition: (_, { type } = {}) => ['highImpact', 'mediumImpact'].includes(type),
      },
      relationTo: 'media',
      required: true,
    },
    stickersField,
  ],
  label: false,
}
