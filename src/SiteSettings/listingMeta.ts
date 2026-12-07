import type { Field, Tab } from 'payload'

import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'

/**
 * Meta tags of pages that aren't documents (the post list, search), edited in
 * Ustawienia witryny. Same fields as a page's SEO tab, per language; empty fields keep the
 * built-in texts and the generated share image.
 */
const metaGroup = (name: string, label: string, description: string): Field => ({
  name,
  type: 'group',
  label,
  localized: true,
  admin: { description },
  fields: [
    OverviewField({
      titlePath: `${name}.title`,
      descriptionPath: `${name}.description`,
      imagePath: `${name}.image`,
    }),
    MetaTitleField({}),
    MetaImageField({ relationTo: 'media' }),
    MetaDescriptionField({}),
    PreviewField({
      titlePath: `${name}.title`,
      descriptionPath: `${name}.description`,
    }),
  ],
})

export const listingMetaTab: Tab = {
  label: 'Wpisy i wyszukiwarka',
  description:
    'Tytuł, opis i grafika udostępniania dla listy wpisów i wyszukiwarki, osobno w każdym języku. Puste pola: domyślne teksty i generowana grafika.',
  fields: [
    metaGroup(
      'postsMeta',
      'Lista wpisów (FuzzNews)',
      'Strona /posts. Kolejne strony listy (/posts/page/2…) używają tego samego opisu i grafiki.',
    ),
    metaGroup(
      'searchMeta',
      'Wyszukiwarka',
      'Strona /search. Nie jest indeksowana w Google; tytuł i opis widać w karcie przeglądarki i przy udostępnianiu linku.',
    ),
  ],
}
