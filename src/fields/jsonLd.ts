import type { Field, Tab } from 'payload'

/**
 * schema.org JSON-LD configurator fields. The site-wide part (Organization, WebSite, the main
 * Event) lives in Site settings → "Dane strukturalne"; pages and posts get a "Schema" tab that
 * controls what is generated for that document. Rendering: `src/utilities/jsonLd`.
 */

const addressFields = (): Field[] => [
  {
    type: 'row',
    fields: [
      { name: 'streetAddress', type: 'text', label: 'Ulica i numer' },
      { name: 'postalCode', type: 'text', label: 'Kod pocztowy' },
    ],
  },
  {
    type: 'row',
    fields: [
      { name: 'addressLocality', type: 'text', label: 'Miejscowość' },
      { name: 'addressRegion', type: 'text', label: 'Region / województwo' },
      {
        name: 'addressCountry',
        type: 'text',
        label: 'Kraj (kod ISO)',
        defaultValue: 'PL',
        admin: { description: 'Dwuliterowy kod, np. PL.' },
      },
    ],
  },
]

export const eventTypeOptions = [
  { label: 'Event (ogólne)', value: 'Event' },
  { label: 'SocialEvent (spotkanie, meetup)', value: 'SocialEvent' },
  { label: 'Festival', value: 'Festival' },
  { label: 'ExhibitionEvent (wystawa, konwent)', value: 'ExhibitionEvent' },
  { label: 'EducationEvent (warsztaty)', value: 'EducationEvent' },
]

/** schema.org Event fields, shared by the site-wide event and a page's own event. */
export const eventSchemaFields = (): Field[] => [
  {
    type: 'row',
    fields: [
      {
        name: 'type',
        type: 'select',
        label: 'Typ wydarzenia',
        defaultValue: 'SocialEvent',
        options: eventTypeOptions,
      },
      {
        name: 'name',
        type: 'text',
        label: 'Nazwa',
        localized: true,
        admin: { description: 'Puste = tytuł strony.' },
      },
    ],
  },
  {
    name: 'description',
    type: 'textarea',
    label: 'Opis',
    localized: true,
    admin: { description: 'Puste = opis SEO strony.' },
  },
  {
    type: 'row',
    fields: [
      {
        name: 'startDate',
        type: 'date',
        label: 'Początek',
        admin: { date: { pickerAppearance: 'dayAndTime' } },
      },
      {
        name: 'endDate',
        type: 'date',
        label: 'Koniec',
        admin: { date: { pickerAppearance: 'dayAndTime' } },
      },
    ],
  },
  {
    type: 'row',
    fields: [
      {
        name: 'eventStatus',
        type: 'select',
        label: 'Status',
        defaultValue: 'EventScheduled',
        options: [
          { label: 'Zaplanowane', value: 'EventScheduled' },
          { label: 'Przełożone (nowa data nieznana)', value: 'EventPostponed' },
          { label: 'Przeniesione na nowy termin', value: 'EventRescheduled' },
          { label: 'Przeniesione online', value: 'EventMovedOnline' },
          { label: 'Odwołane', value: 'EventCancelled' },
        ],
      },
      {
        name: 'attendanceMode',
        type: 'select',
        label: 'Forma udziału',
        defaultValue: 'Offline',
        options: [
          { label: 'Stacjonarnie', value: 'Offline' },
          { label: 'Online', value: 'Online' },
          { label: 'Hybrydowo', value: 'Mixed' },
        ],
      },
    ],
  },
  {
    name: 'image',
    type: 'upload',
    relationTo: 'media',
    label: 'Obraz',
    admin: { description: 'Puste = obraz SEO strony lub logo organizacji.' },
  },
  {
    name: 'location',
    type: 'group',
    label: 'Miejsce',
    fields: [
      { name: 'name', type: 'text', label: 'Nazwa miejsca', admin: { description: 'Np. Hotel Ameliówka.' } },
      ...addressFields(),
      {
        name: 'url',
        type: 'text',
        label: 'Adres URL (wydarzenie online / hybrydowe)',
        admin: { description: 'Link do transmisji lub pokoju online.' },
      },
    ],
  },
  {
    name: 'offers',
    type: 'array',
    label: 'Oferty / bilety',
    labels: { singular: 'Oferta', plural: 'Oferty' },
    fields: [
      {
        type: 'row',
        fields: [
          { name: 'name', type: 'text', label: 'Nazwa' },
          { name: 'price', type: 'number', label: 'Cena', min: 0 },
          { name: 'priceCurrency', type: 'text', label: 'Waluta', defaultValue: 'PLN' },
        ],
      },
      {
        type: 'row',
        fields: [
          {
            name: 'availability',
            type: 'select',
            label: 'Dostępność',
            defaultValue: 'InStock',
            options: [
              { label: 'Dostępne', value: 'InStock' },
              { label: 'Ograniczona liczba', value: 'LimitedAvailability' },
              { label: 'Przedsprzedaż', value: 'PreOrder' },
              { label: 'Wyprzedane', value: 'SoldOut' },
            ],
          },
          {
            name: 'validFrom',
            type: 'date',
            label: 'Sprzedaż od',
            admin: { date: { pickerAppearance: 'dayAndTime' } },
          },
        ],
      },
      { name: 'url', type: 'text', label: 'Link do zakupu / rejestracji' },
    ],
  },
]

const validateCustomJsonLd = (value: unknown): string | true => {
  if (value === null || value === undefined || value === '') return true
  if (typeof value !== 'object') return 'Wpisz obiekt JSON-LD, tablicę obiektów albo obiekt z @graph.'
  const nodes = Array.isArray(value)
    ? value
    : Array.isArray((value as { '@graph'?: unknown })['@graph'])
      ? ((value as { '@graph': unknown[] })['@graph'] ?? [])
      : [value]
  for (const node of nodes) {
    if (!node || typeof node !== 'object' || Array.isArray(node)) {
      return 'Każdy element musi być obiektem JSON-LD.'
    }
    if (!('@type' in node)) return 'Każdy obiekt musi mieć pole "@type".'
  }
  return true
}

const notDisabled = (_: unknown, siblingData: { disabled?: boolean } | undefined) =>
  !siblingData?.disabled

const customJsonLdField = (): Field => ({
  name: 'custom',
  type: 'json',
  label: 'Własny JSON-LD',
  localized: true,
  validate: validateCustomJsonLd as never,
  admin: {
    condition: notDisabled,
    description:
      'Opcjonalnie. Obiekt, tablica obiektów albo { "@graph": [...] } — dopisywane do grafu strony. "@context" można pominąć. Do obiektów wygenerowanych automatycznie odwołuj się przez "@id" (np. "<adres strony>#webpage", "<adres witryny>/#organization").',
  },
})

const commonDocFields = (): Field[] => [
  {
    name: 'disabled',
    type: 'checkbox',
    label: 'Wyłącz dane strukturalne na tej stronie',
    defaultValue: false,
  },
  {
    name: 'breadcrumbs',
    type: 'checkbox',
    label: 'Generuj okruszki (BreadcrumbList)',
    defaultValue: true,
    admin: { condition: notDisabled },
  },
]

/** "Schema" tab for pages. */
export const pageJsonLdTab = (): Tab => ({
  label: 'Schema',
  description: 'Dane strukturalne schema.org (JSON-LD) dla wyszukiwarek.',
  fields: [
    {
      name: 'jsonLd',
      type: 'group',
      label: false,
      fields: [
        ...commonDocFields(),
        {
          name: 'pageType',
          type: 'select',
          label: 'Typ strony',
          defaultValue: 'WebPage',
          options: [
            { label: 'WebPage (zwykła strona)', value: 'WebPage' },
            { label: 'AboutPage (o nas)', value: 'AboutPage' },
            { label: 'ContactPage (kontakt)', value: 'ContactPage' },
            { label: 'CollectionPage (lista / archiwum)', value: 'CollectionPage' },
            { label: 'ItemPage (pojedynczy element)', value: 'ItemPage' },
          ],
          admin: { condition: notDisabled },
        },
        {
          name: 'eventMode',
          type: 'select',
          label: 'Wydarzenie (Event)',
          defaultValue: 'inherit',
          options: [
            { label: 'Wg ustawień witryny', value: 'inherit' },
            { label: 'Zawsze wydarzenie z ustawień witryny', value: 'site' },
            { label: 'Własne wydarzenie tej strony', value: 'custom' },
            { label: 'Bez wydarzenia', value: 'none' },
          ],
          admin: {
            condition: notDisabled,
            description:
              'Ustawienia witryny → Dane strukturalne decydują, na których stronach domyślnie pojawia się główne wydarzenie.',
          },
        },
        {
          name: 'event',
          type: 'group',
          label: 'Własne wydarzenie',
          admin: {
            condition: (_, siblingData) =>
              !siblingData?.disabled && siblingData?.eventMode === 'custom',
          },
          fields: eventSchemaFields(),
        },
        customJsonLdField(),
      ],
    },
  ],
})

/** "Schema" tab for posts. */
export const postJsonLdTab = (): Tab => ({
  label: 'Schema',
  description: 'Dane strukturalne schema.org (JSON-LD) dla wyszukiwarek.',
  fields: [
    {
      name: 'jsonLd',
      type: 'group',
      label: false,
      fields: [
        ...commonDocFields(),
        {
          name: 'articleType',
          type: 'select',
          label: 'Typ artykułu',
          defaultValue: 'BlogPosting',
          options: [
            { label: 'BlogPosting (wpis)', value: 'BlogPosting' },
            { label: 'NewsArticle (aktualność)', value: 'NewsArticle' },
            { label: 'Article (artykuł)', value: 'Article' },
          ],
          admin: { condition: notDisabled },
        },
        customJsonLdField(),
      ],
    },
  ],
})

/** "Dane strukturalne" tab for Site settings. */
export const siteJsonLdTab = (): Tab => ({
  label: 'Dane strukturalne',
  description:
    'schema.org JSON-LD. Organizacja i witryna są dodawane na każdej podstronie; strony, wpisy i okruszki generują się automatycznie (szczegóły w zakładce „Schema” strony/wpisu).',
  fields: [
    {
      name: 'jsonLd',
      type: 'group',
      label: false,
      fields: [
        {
          name: 'organization',
          type: 'group',
          label: 'Organizacja',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'type',
                  type: 'select',
                  label: 'Typ',
                  defaultValue: 'Organization',
                  options: [
                    { label: 'Organization', value: 'Organization' },
                    { label: 'NGO (organizacja pozarządowa)', value: 'NGO' },
                    { label: 'Corporation (firma)', value: 'Corporation' },
                  ],
                },
                { name: 'name', type: 'text', label: 'Nazwa', defaultValue: 'Fuzzler' },
                { name: 'legalName', type: 'text', label: 'Nazwa prawna' },
              ],
            },
            {
              name: 'description',
              type: 'textarea',
              label: 'Opis',
              localized: true,
              admin: { description: 'Puste = domyślny opis witryny.' },
            },
            {
              name: 'logo',
              type: 'upload',
              relationTo: 'media',
              label: 'Logo',
              admin: {
                description: 'Kwadratowe lub poziome, min. 112×112 px. Puste = logo z grafik Open Graph.',
              },
            },
            {
              type: 'row',
              fields: [
                { name: 'email', type: 'email', label: 'E-mail' },
                { name: 'telephone', type: 'text', label: 'Telefon' },
                { name: 'foundingDate', type: 'text', label: 'Rok/data założenia', admin: { description: 'Np. 2019 albo 2019-05-01.' } },
              ],
            },
            {
              name: 'address',
              type: 'group',
              label: 'Adres',
              fields: addressFields(),
            },
            {
              name: 'useFooterSocials',
              type: 'checkbox',
              label: 'Dodaj linki social ze stopki do sameAs',
              defaultValue: true,
            },
            {
              name: 'sameAs',
              type: 'array',
              label: 'Profile (sameAs)',
              labels: { singular: 'Profil', plural: 'Profile' },
              admin: { description: 'Pełne adresy profili: Telegram, Instagram, Wikipedia itp.' },
              fields: [{ name: 'url', type: 'text', label: 'URL', required: true }],
            },
          ],
        },
        {
          name: 'website',
          type: 'group',
          label: 'Witryna',
          fields: [
            {
              name: 'name',
              type: 'text',
              label: 'Nazwa witryny',
              defaultValue: 'Fuzzler',
              admin: { description: 'Nazwa pokazywana przez Google w wynikach wyszukiwania.' },
            },
            { name: 'alternateName', type: 'text', label: 'Nazwa alternatywna' },
            {
              name: 'searchAction',
              type: 'checkbox',
              label: 'Dodaj wyszukiwarkę witryny (SearchAction)',
              defaultValue: true,
            },
          ],
        },
        {
          name: 'event',
          type: 'group',
          label: 'Główne wydarzenie',
          fields: [
            {
              name: 'enabled',
              type: 'checkbox',
              label: 'Publikuj wydarzenie w danych strukturalnych',
              defaultValue: false,
            },
            {
              name: 'attachTo',
              type: 'select',
              label: 'Gdzie dołączać',
              defaultValue: 'home',
              options: [
                { label: 'Tylko strona główna', value: 'home' },
                { label: 'Wszystkie strony', value: 'allPages' },
                { label: 'Wybrane strony', value: 'selected' },
              ],
              admin: {
                condition: (_, siblingData) => Boolean(siblingData?.enabled),
                description: 'Strona może to nadpisać w swojej zakładce „Schema”.',
              },
            },
            {
              name: 'pages',
              type: 'relationship',
              relationTo: 'pages',
              hasMany: true,
              label: 'Wybrane strony',
              admin: {
                condition: (_, siblingData) =>
                  Boolean(siblingData?.enabled) && siblingData?.attachTo === 'selected',
              },
            },
            {
              type: 'collapsible',
              label: 'Szczegóły wydarzenia',
              admin: { condition: (_, siblingData) => Boolean(siblingData?.enabled) },
              fields: eventSchemaFields(),
            },
          ],
        },
      ],
    },
  ],
})
