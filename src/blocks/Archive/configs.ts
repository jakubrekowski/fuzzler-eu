import type { Block } from 'payload'

const seasonHelp = 'Puste = edycja ustawiona na tej stronie (pole „Edycja” w panelu bocznym).'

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
    { name: 'heading', type: 'text', label: 'Nagłówek', localized: true, admin: { placeholder: 'Tak było w 2025' } },
    { name: 'lead', type: 'textarea', label: 'Wstęp', localized: true },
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

/** Top of an archive page: label, big inked title, post-it and tabs to the edition pages. */
export const ArchiveHeader: Block = {
  slug: 'archiveHeader',
  interfaceName: 'ArchiveHeaderBlock',
  labels: { singular: 'Nagłówek archiwum', plural: 'Nagłówki archiwum' },
  fields: [
    { name: 'label', type: 'text', label: 'Etykieta (dymo)', localized: true, admin: { placeholder: 'Archiwum Fuzzlera' } },
    {
      type: 'row',
      fields: [
        { name: 'title', type: 'text', label: 'Tytuł', localized: true, required: true, admin: { width: '60%' } },
        {
          name: 'accent',
          type: 'text',
          label: 'Dopisek w kolorze pieczątki',
          localized: true,
          admin: { width: '40%', placeholder: 'Fuzzlera' },
        },
      ],
    },
    { name: 'note', type: 'textarea', label: 'Karteczka', localized: true },
    {
      name: 'showEditions',
      type: 'checkbox',
      label: 'Zakładki z edycjami',
      defaultValue: true,
      admin: { description: 'Linki do stron edycji z tej samej grupy stron.' },
    },
  ],
}

/** One edition in a folder sheet: dates stamp, description, index of links, photo, piles. */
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
      type: 'row',
      fields: [
        {
          name: 'photoSide',
          type: 'select',
          label: 'Zdjęcie',
          defaultValue: 'right',
          options: [
            { label: 'Po prawej', value: 'right' },
            { label: 'Po lewej', value: 'left' },
          ],
          admin: { width: '33%' },
        },
        { name: 'showCommunity', type: 'checkbox', label: 'Fotki uczestników', defaultValue: true, admin: { width: '33%' } },
        { name: 'showVideos', type: 'checkbox', label: 'Wideo', defaultValue: true, admin: { width: '33%' } },
      ],
    },
    {
      name: 'pileLimit',
      type: 'number',
      label: 'Ile kupek w rzędzie',
      defaultValue: 4,
      min: 1,
      max: 12,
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
    { name: 'heading', type: 'text', label: 'Nagłówek', localized: true, admin: { placeholder: 'Zdjęcia i wideo' } },
    { name: 'showFilters', type: 'checkbox', label: 'Zakładki: oficjalne / uczestnicy / wideo / zewnętrzne', defaultValue: true },
  ],
}

export const archiveBlocks = [EditionTeaser, ArchiveHeader, EditionOutline, AlbumBoard]
export const archiveBlockSlugs = new Set(archiveBlocks.map((b) => b.slug))
