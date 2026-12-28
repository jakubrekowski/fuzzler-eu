import type { Block } from 'payload'

const seasonHelp = 'Puste = edycja ustawiona na tej stronie (pole „Edycja” w panelu bocznym).'
const highlightHelp = 'Użyj [[tekst]] aby wyróżnić fragment kolorem.'

/** Home page: the last edition as a manila folder, or several folders thrown on the table. */
export const EditionTeaser: Block = {
  slug: 'editionTeaser',
  interfaceName: 'EditionTeaserBlock',
  labels: { singular: 'Poprzednie edycje (teczki)', plural: 'Poprzednie edycje (teczki)' },
  fields: [
    {
      name: 'mode',
      type: 'radio',
      label: 'Pokaż',
      defaultValue: 'latest',
      options: [
        { label: 'Ostatnią edycję (jedna teczka)', value: 'latest' },
        { label: 'Kilka edycji (teczki na stole)', value: 'many' },
      ],
      admin: { layout: 'horizontal' },
    },
    {
      name: 'seasons',
      type: 'relationship',
      relationTo: 'seasons',
      hasMany: true,
      label: 'Edycje',
      admin: {
        description: 'Puste = zarchiwizowane edycje, od najnowszej. Na stole mieszczą się 3 teczki.',
      },
    },
    { name: 'kicker', type: 'text', label: 'Nadtytuł', localized: true, admin: { placeholder: 'Poprzednia edycja' } },
    {
      name: 'heading',
      type: 'text',
      label: 'Nagłówek',
      localized: true,
      admin: { placeholder: 'Tak było w [[2025]]', description: highlightHelp },
    },
    { name: 'lead', type: 'textarea', label: 'Wstęp', localized: true, admin: { description: highlightHelp } },
    {
      name: 'note',
      type: 'text',
      label: 'Karteczka na teczce',
      localized: true,
      admin: {
        condition: (_, s) => s?.mode !== 'many',
        description: 'Puste = liczba zdjęć i filmów w środku.',
      },
    },
    {
      name: 'archivePage',
      type: 'relationship',
      relationTo: 'pages',
      label: 'Strona „wszystkie edycje”',
      admin: { description: 'Puste = strona nadrzędna stron edycji.' },
    },
  ],
}

/** One edition in a folder sheet: dates stamp, description, index of links, photo. Albums and videos are the album board's job. */
export const EditionOutline: Block = {
  slug: 'editionOutline',
  interfaceName: 'EditionOutlineBlock',
  labels: { singular: 'Zarys edycji', plural: 'Zarysy edycji' },
  fields: [
    { name: 'season', type: 'relationship', relationTo: 'seasons', label: 'Edycja', admin: { description: seasonHelp } },
    {
      name: 'summary',
      type: 'textarea',
      label: 'Opis',
      localized: true,
      admin: { description: 'Puste = opis z sezonu.' },
    },
    {
      name: 'photoSide',
      type: 'select',
      label: 'Zdjęcie',
      defaultValue: 'right',
      options: [
        { label: 'Po prawej', value: 'right' },
        { label: 'Po lewej', value: 'left' },
      ],
    },
  ],
}

/** Every album of an edition as piles of instax prints, filterable by kind. */
export const AlbumBoard: Block = {
  slug: 'albumBoard',
  interfaceName: 'AlbumBoardBlock',
  labels: { singular: 'Albumy edycji', plural: 'Albumy edycji' },
  fields: [
    { name: 'season', type: 'relationship', relationTo: 'seasons', label: 'Edycja', admin: { description: seasonHelp } },
    {
      name: 'heading',
      type: 'text',
      label: 'Nagłówek',
      localized: true,
      admin: { placeholder: 'Zdjęcia i wideo', description: highlightHelp },
    },
    { name: 'showFilters', type: 'checkbox', label: 'Zakładki: oficjalne / uczestnicy / wideo', defaultValue: true },
  ],
}

/** FuzzNews posts of an edition as newspaper clippings: a few at first, the rest on demand. */
export const EditionPosts: Block = {
  slug: 'editionPosts',
  interfaceName: 'EditionPostsBlock',
  labels: { singular: 'Wpisy edycji', plural: 'Wpisy edycji' },
  fields: [
    { name: 'season', type: 'relationship', relationTo: 'seasons', label: 'Edycja', admin: { description: seasonHelp } },
    {
      name: 'heading',
      type: 'text',
      label: 'Nagłówek',
      localized: true,
      admin: { placeholder: 'Wpisy z tej edycji', description: highlightHelp },
    },
    {
      name: 'limit',
      type: 'number',
      label: 'Ile wpisów pokazać od razu',
      defaultValue: 3,
      min: 1,
      max: 24,
      admin: {
        step: 1,
        description:
          'Od najnowszego, pierwszy jest duży. Resztę odsłania przycisk „Pokaż wszystkie”. Pełne rzędy dają 3, 6 i 9.',
      },
    },
  ],
}

export const archiveBlocks = [EditionTeaser, EditionOutline, AlbumBoard, EditionPosts]
export const archiveBlockSlugs = new Set(archiveBlocks.map((b) => b.slug))
