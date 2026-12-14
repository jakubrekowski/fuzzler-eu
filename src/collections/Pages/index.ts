import type { CollectionConfig } from 'payload'

import { adminGroups } from '@/admin/groups'
import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { Archive } from '../../blocks/ArchiveBlock/config'
import { CallToAction } from '../../blocks/CallToAction/config'
import { Content } from '../../blocks/Content/config'
import { FormBlock } from '../../blocks/Form/config'
import { MediaBlock } from '../../blocks/MediaBlock/config'
import { MarqueeBlock } from '../../blocks/Marquee/config'
import { FeaturesBlock } from '../../blocks/Features/config'
import { PricingBlock } from '../../blocks/Pricing/config'
import { Schedule } from '../../blocks/Schedule/config'
import { Countdown } from '../../blocks/Countdown/config'
import { Dashboard } from '../../blocks/Dashboard/config'
import { FAQ } from '../../blocks/FAQ/config'
import { SocialBlock } from '../../blocks/Social/config'
import { PostsArchiveBlock } from '../../blocks/PostsArchive/config'
import { EventBanner } from '../../blocks/EventBanner/config'
import { CrewList } from '../../blocks/CrewList/config'
import { RecommendedOrganizations } from '../../blocks/RecommendedOrganizations/config'
import { Gallery } from '../../blocks/Gallery/config'
import { archiveBlocks } from '../../blocks/Archive/configs'
import { withStickers } from '@/fields/stickers'
import { pageJsonLdTab } from '@/fields/jsonLd'
import { withAdminPreview } from '../../blocks/adminPreview'
import { hero } from '@/heros/config'
import { slugField } from 'payload'
import { populatePublishedAt } from '../../hooks/populatePublishedAt'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import { revalidateDelete, revalidatePage } from './hooks/revalidatePage'

import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'

export const Pages: CollectionConfig<'pages'> = {
  slug: 'pages',
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  // This config controls what's populated by default when a page is referenced
  // https://payloadcms.com/docs/queries/select#defaultpopulate-collection-config-property
  // Type safe if the collection slug generic is passed to `CollectionConfig` - `CollectionConfig<'pages'>
  defaultPopulate: {
    title: true,
    slug: true,
  },
  admin: {
    group: adminGroups.content,
    defaultColumns: ['title', 'slug', 'updatedAt'],
    livePreview: {
      url: ({ data, req, locale }) =>
        generatePreviewPath({
          slug: data?.slug,
          id: data?.id,
          collection: 'pages',
          locale: locale?.code,
          req,
        }),
    },
    preview: (data, { req, locale }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        id: data?.id as number | undefined,
        collection: 'pages',
        locale,
        req,
      }),
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          fields: [hero],
          label: 'Hero',
        },
        {
          fields: [
            {
              name: 'layout',
              type: 'blocks',
              localized: true,
              blocks: [
                CallToAction,
                EventBanner,
                CrewList,
                RecommendedOrganizations,
                Gallery,
                Content,
                MediaBlock,
                Archive,
                FormBlock,
                MarqueeBlock,
                FeaturesBlock,
                PricingBlock,
                Schedule,
                Countdown,
                Dashboard,
                FAQ,
                SocialBlock,
                PostsArchiveBlock,
                ...archiveBlocks,
              ].map((block) => withStickers(withAdminPreview(block))),
              required: true,
              admin: {
                initCollapsed: true,
              },
            },
          ],
          label: 'Content',
        },
        {
          name: 'meta',
          label: 'SEO',
          localized: true,
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({
              hasGenerateFn: true,
            }),
            MetaImageField({
              relationTo: 'media',
            }),

            MetaDescriptionField({}),
            PreviewField({
              // if the `generateUrl` function is configured
              hasGenerateFn: true,

              // field paths to match the target field for data
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
        pageJsonLdTab(),
      ],
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        position: 'sidebar',
      },
    },
    slugField({ localized: true }),
    {
      name: 'parent',
      type: 'relationship',
      relationTo: 'pages',
      label: 'Strona nadrzędna',
      index: true,
      filterOptions: ({ id }) => (id ? { id: { not_equals: id } } : true),
      admin: {
        position: 'sidebar',
        description: 'Adres strony zaczyna się od adresu rodzica, np. /poprzednie-edycje/sezon-2.',
      },
    },
    {
      name: 'appearance',
      type: 'group',
      label: 'Wygląd strony',
      admin: { position: 'sidebar' },
      fields: [
        {
          name: 'skin',
          type: 'select',
          label: 'Skórka',
          defaultValue: 'inherit',
          options: [
            { label: 'Jak strona nadrzędna', value: 'inherit' },
            { label: 'Zwykła (motyw witryny)', value: 'default' },
            { label: 'Archiwum (papier, teczki, pieczątki)', value: 'archive' },
          ],
          admin: {
            description:
              'Zmienia wygląd treści strony i jej podstron. Nagłówek i stopka zostają w motywie witryny.',
          },
        },
      ],
    },
    {
      name: 'edition',
      type: 'relationship',
      relationTo: 'seasons',
      label: 'Edycja',
      index: true,
      admin: {
        position: 'sidebar',
        description:
          'Strona tej edycji: bloki archiwum biorą z niej sezon, a albumy dostają adresy pod tą stroną.',
      },
    },
  ],
  hooks: {
    afterChange: [revalidatePage],
    beforeChange: [populatePublishedAt],
    afterDelete: [revalidateDelete],
  },
  versions: {
    drafts: {
      autosave: {
        interval: 3000, // Increased from 100ms to reduce database load and lag
      },
      schedulePublish: true,
    },
    maxPerDoc: 50,
  },
}
