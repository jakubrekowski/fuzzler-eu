import type { GlobalConfig } from 'payload'

import { adminGroups } from '@/admin/groups'
import { defaultSiteTheme, siteThemeOptions } from '@/themes/registry'
import { revalidateSiteSettings } from './hooks/revalidateSiteSettings'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Ustawienia witryny',
  access: {
    read: () => true,
  },
  admin: {
    group: adminGroups.layout,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Wygląd',
          fields: [
            {
              name: 'theme',
              type: 'select',
              label: 'Motyw strony',
              required: true,
              defaultValue: defaultSiteTheme,
              options: siteThemeOptions,
              admin: {
                description:
                  'Motyw dla wszystkich odwiedzających. Jeśli motyw ma wariant jasny i ciemny, odwiedzający mogą go przełączyć (domyślnie zgodnie z ustawieniem systemu).',
              },
            },
          ],
        },
        {
          label: 'Open Graph',
          fields: [
            {
              name: 'og',
              type: 'group',
              label: 'Grafiki social (Open Graph)',
              fields: [
                {
                  name: 'logo',
                  type: 'upload',
                  relationTo: 'media',
                  admin: {
                    description:
                      'Logo wyświetlane na generowanych grafikach udostępniania (np. PNG/SVG z przezroczystym tłem).',
                  },
                },
                {
                  name: 'icon',
                  type: 'upload',
                  relationTo: 'media',
                  admin: {
                    description:
                      'Ikona maskotki w lewym górnym rogu — bez tła, najlepiej PNG/SVG z przezroczystością.',
                  },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateSiteSettings],
  },
}
