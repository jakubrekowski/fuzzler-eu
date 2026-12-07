import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'

import { adminGroups } from '@/admin/groups'
import { anyone } from '../../access/anyone'
import { authenticated } from '../../access/authenticated'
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
          'Wpisy z sezonu znikają z listy wieści i trafiają do archiwum (/posts/archiwum/…). Artykuły nadal działają pod swoimi adresami.',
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
    slugField({ position: undefined }),
  ],
  hooks: {
    afterChange: [labelPostsInSeason, revalidateSeason],
    afterDelete: [revalidateSeasonDelete],
  },
}
