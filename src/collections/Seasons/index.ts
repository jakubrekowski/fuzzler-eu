import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'

import { adminGroups } from '@/admin/groups'
import { anyone } from '../../access/anyone'
import { authenticated } from '../../access/authenticated'
import { createEditionPage } from './createEditionPage'
import { labelPostsInSeason, revalidateSeason, revalidateSeasonDelete } from './hooks'

/**
 * A season (edition) of the event. Posts are labelled with the season whose date range holds
 * their publication date; an archived season moves its posts off the main /posts feed into
 * /posts/archiwum/<slug>.
 */
export const Seasons: CollectionConfig<'seasons'> = {
  slug: 'seasons',
  labels: { singular: 'Sezon', plural: 'Sezony' },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    group: adminGroups.content,
    useAsTitle: 'title',
    defaultColumns: ['title', 'startDate', 'endDate', 'archived'],
    description:
      'Po zapisaniu sezonu wszystkie wpisy bez sezonu, opublikowane w jego zakresie dat, dostają tę etykietę.',
  },
  defaultSort: '-startDate',
  defaultPopulate: {
    title: true,
    slug: true,
    number: true,
    startDate: true,
    endDate: true,
    location: true,
    archived: true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Nazwa',
      required: true,
      localized: true,
      admin: { placeholder: 'Sezon 1' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'startDate',
          type: 'date',
          label: 'Od',
          admin: {
            date: { pickerAppearance: 'dayOnly', displayFormat: 'dd.MM.yyyy' },
            description: 'Puste = od początku.',
          },
        },
        {
          name: 'endDate',
          type: 'date',
          label: 'Do (włącznie)',
          admin: {
            date: { pickerAppearance: 'dayOnly', displayFormat: 'dd.MM.yyyy' },
            description: 'Puste = do dziś (sezon trwa).',
          },
          validate: (value: unknown, { siblingData }: { siblingData: { startDate?: string | null } }) => {
            if (value && siblingData?.startDate && new Date(value as string) < new Date(siblingData.startDate)) {
              return 'Data końca musi być po dacie początku.'
            }
            return true
          },
        },
      ],
    },
    {
      name: 'archived',
      type: 'checkbox',
      label: 'Archiwum',
      defaultValue: false,
      admin: {
        description:
          'Wpisy z sezonu znikają z listy FuzzNews i trafiają do archiwum (/posts/archiwum/…). Artykuły nadal działają pod swoimi adresami.',
      },
    },
    {
      name: 'relabel',
      type: 'checkbox',
      label: 'Nadpisz sezon we wpisach z zakresu',
      defaultValue: false,
      virtual: true,
      admin: {
        description:
          'Jednorazowo: przy zapisie przypisz ten sezon także wpisom z zakresu, które mają już inny sezon.',
      },
    },
    {
      type: 'collapsible',
      label: 'Archiwum edycji',
      admin: {
        initCollapsed: false,
        description:
          'Dane do teczki edycji (strona główna, strona „Poprzednie edycje”, strona edycji). Sam sezon nie ma adresu: zaznacz „Utwórz stronę edycji” albo wybierz sezon w polu „Edycja” na istniejącej stronie.',
      },
      fields: [
        {
          name: 'createPage',
          type: 'checkbox',
          label: 'Utwórz stronę edycji',
          defaultValue: false,
          virtual: true,
          admin: {
            description:
              'Jednorazowo: przy zapisie od razu publikuje stronę /poprzednie-edycje/<slug sezonu>, a jeśli trzeba, także „Poprzednie edycje”. Gdy edycja ma już stronę, nic nie zmienia.',
          },
        },
        {
          type: 'row',
          fields: [
            {
              name: 'number',
              type: 'number',
              label: 'Numer edycji',
              min: 0,
              admin: { width: '25%', description: '0 = pilot.' },
            },
            {
              name: 'location',
              type: 'text',
              label: 'Miejsce',
              admin: { width: '45%', placeholder: 'Ameliówka', description: 'Bez adresu.' },
            },
            {
              name: 'attendees',
              type: 'number',
              label: 'Uczestników',
              min: 0,
              admin: { width: '30%' },
            },
          ],
        },
        {
          name: 'tagline',
          type: 'text',
          label: 'Hasło',
          localized: true,
          admin: { placeholder: '180 futer, nowa sala MeetUp Zone i noc, której nikt nie przespał.' },
        },
        {
          name: 'summary',
          type: 'textarea',
          label: 'Opis edycji',
          localized: true,
          maxLength: 400,
          admin: {
            description: 'Kilka zdań na kartce w teczce. Trafia też do opisu dla wyszukiwarek i llms.txt.',
          },
        },
        {
          name: 'cover',
          type: 'upload',
          relationTo: ['media', 'photos'],
          label: 'Zdjęcie edycji',
          admin: {
            description:
              'Duża odbitka w teczce i w zarysie edycji. Może być z mediów (także wgrane tutaj, bez albumu) albo z albumów (Zdjęcia z archiwum). Puste = zdjęcie z albumu oficjalnego.',
          },
        },
        {
          name: 'albums',
          type: 'join',
          collection: 'albums',
          on: 'season',
          label: 'Albumy',
          defaultSort: 'sortOrder',
          admin: { defaultColumns: ['title', 'kind', 'source'] },
        },
      ],
    },
    slugField({ position: undefined }),
  ],
  hooks: {
    afterChange: [labelPostsInSeason, createEditionPage, revalidateSeason],
    afterDelete: [revalidateSeasonDelete],
  },
}
