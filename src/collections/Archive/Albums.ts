import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'

import { adminGroups } from '@/admin/groups'
import { authenticated } from '@/access/authenticated'
import { licenseOptions } from '@/archive/licenses'
import { PILE_PRINTS } from '@/archive/pile'
import { detectPlatform, platformOptions } from '@/archive/platforms'
import { visibleToPublic } from './Photos'
import { revalidateArchive, revalidateArchiveDelete } from './hooks'

/**
 * A pile of photos from one edition: official (crew photographers) or from participants.
 * `upload` albums hold their photos here (bulk upload from the album's "Zdjęcia" tab) and get an
 * album page under the edition page. `external` albums only link out (Google Photos, Flickr…);
 * the 1–3 photos uploaded to them are the preview prints on the pile.
 */
export const Albums: CollectionConfig<'albums'> = {
  slug: 'albums',
  labels: { singular: 'Album', plural: 'Albumy' },
  access: {
    create: authenticated,
    delete: authenticated,
    read: visibleToPublic,
    update: authenticated,
  },
  admin: {
    group: adminGroups.media,
    useAsTitle: 'title',
    defaultColumns: ['title', 'season', 'kind', 'source', 'updatedAt'],
    listSearchableFields: ['title', 'slug'],
    description:
      'Albumy edycji. Zdjęcia wgrywasz w zakładce „Zdjęcia” albumu (można wiele naraz). Album zewnętrzny to link + 1–3 zdjęcia na podgląd.',
  },
  defaultSort: ['season', 'sortOrder', 'createdAt'],
  defaultPopulate: {
    title: true,
    slug: true,
    season: true,
    kind: true,
    source: true,
    url: true,
    platform: true,
    itemCount: true,
    author: true,
    defaultLicense: true,
    previews: true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Tytuł',
      required: true,
      localized: true,
      admin: { placeholder: 'Sobota: parada' },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Album',
          fields: [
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
                  name: 'kind',
                  type: 'select',
                  label: 'Rodzaj',
                  required: true,
                  defaultValue: 'community',
                  options: [
                    { label: 'Oficjalne', value: 'official' },
                    { label: 'Od uczestników', value: 'community' },
                  ],
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'source',
              type: 'radio',
              label: 'Zdjęcia',
              required: true,
              defaultValue: 'upload',
              options: [
                { label: 'Wgrane do nas (strona albumu)', value: 'upload' },
                { label: 'Album zewnętrzny (link)', value: 'external' },
              ],
              admin: { layout: 'horizontal' },
            },
            {
              type: 'row',
              admin: { condition: (_, s) => s?.source === 'external' },
              fields: [
                {
                  name: 'url',
                  type: 'text',
                  label: 'Link do albumu',
                  admin: { width: '60%', placeholder: 'https://photos.app.goo.gl/…' },
                  validate: (value: unknown, { siblingData }: { siblingData: { source?: string } }) => {
                    if (siblingData?.source !== 'external') return true
                    if (!value) return 'Podaj link do albumu.'
                    try {
                      const u = new URL(String(value))
                      return u.protocol === 'https:' || u.protocol === 'http:' ? true : 'Link musi zaczynać się od https://'
                    } catch {
                      return 'To nie wygląda na link.'
                    }
                  },
                },
                {
                  name: 'platform',
                  type: 'select',
                  label: 'Platforma',
                  options: platformOptions,
                  admin: {
                    width: '20%',
                    description: 'Rozpoznawana z linku.',
                  },
                },
                {
                  name: 'itemCount',
                  type: 'number',
                  label: 'Liczba zdjęć/filmów',
                  min: 0,
                  admin: { width: '20%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'author',
                  type: 'relationship',
                  relationTo: 'contributors',
                  label: 'Autor',
                  admin: {
                    width: '50%',
                    description: 'Trafia do każdego wgrywanego zdjęcia (można zmienić przy zdjęciu).',
                  },
                },
                {
                  name: 'defaultLicense',
                  type: 'select',
                  label: 'Licencja zdjęć',
                  options: licenseOptions,
                  admin: {
                    width: '50%',
                    description:
                      'Dotyczy wszystkich zdjęć albumu. Puste = licencja domyślna autora, a bez niej „wszystkie prawa zastrzeżone”.',
                  },
                },
              ],
            },
            {
              name: 'description',
              type: 'textarea',
              label: 'Opis',
              localized: true,
              maxLength: 400,
            },
            {
              name: 'previews',
              type: 'upload',
              relationTo: 'photos',
              hasMany: true,
              maxRows: PILE_PRINTS,
              label: 'Zdjęcia na kupce (do 3)',
              filterOptions: ({ id }) => (id ? { album: { equals: id } } : false),
              admin: {
                // A photo made here would have no album yet: uploads go through the „Zdjęcia” tab.
                allowCreate: false,
                description:
                  'Wybierz do 3 zdjęć z tego albumu, pierwsze leży na wierzchu. Wolne miejsca zajmą wyróżnione, a potem kolejne zdjęcia albumu.',
              },
            },
          ],
        },
        {
          label: 'Zdjęcia',
          fields: [
            {
              name: 'photos',
              type: 'join',
              collection: 'photos',
              on: 'album',
              label: 'Zdjęcia',
              defaultLimit: 60,
              defaultSort: 'sortOrder',
              admin: {
                defaultColumns: ['filename', 'author', 'hidden'],
                components: { Field: '@/collections/Archive/components/AlbumPhotos#AlbumPhotos' },
              },
            },
            {
              name: 'videos',
              type: 'join',
              collection: 'videos',
              on: 'album',
              label: 'Filmy',
              defaultLimit: 30,
            },
          ],
        },
      ],
    },
    {
      name: 'date',
      type: 'date',
      label: 'Data',
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly', displayFormat: 'dd.MM.yyyy' } },
    },
    {
      name: 'sortOrder',
      type: 'number',
      label: 'Kolejność',
      defaultValue: 0,
      admin: { position: 'sidebar', description: 'Mniejsza liczba = wyżej na tablicy edycji.' },
    },
    {
      name: 'hidden',
      type: 'checkbox',
      label: 'Ukryj album',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    slugField({ position: 'sidebar' }),
  ],
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data?.source === 'external' && data.url) {
          const detected = detectPlatform(data.url)
          // An unknown host keeps whatever the editor picked.
          data.platform = detected && detected !== 'other' ? detected : data.platform || 'other'
        }
        return data
      },
    ],
    afterChange: [revalidateArchive],
    afterDelete: [revalidateArchiveDelete],
  },
}
