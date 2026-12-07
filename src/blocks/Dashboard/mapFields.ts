import type { Field, GroupField } from 'payload'

/** Kinds of places a map marker can represent. Keep in sync with `placeKindMeta` (mapShared.ts). */
export const placeKindOptions = [
  { label: 'Hotel / nocleg', value: 'hotel' },
  { label: 'Parking', value: 'parking' },
  { label: 'Przystanek autobusowy', value: 'bus' },
  { label: 'Przystanek tramwajowy', value: 'tram' },
  { label: 'Stacja kolejowa', value: 'train' },
  { label: 'Stacja metra', value: 'metro' },
  { label: 'Postój taxi', value: 'taxi' },
  { label: 'Lotnisko', value: 'airport' },
  { label: 'Jedzenie', value: 'food' },
  { label: 'Sklep', value: 'shop' },
  { label: 'Wejście', value: 'entrance' },
  { label: 'Informacja', value: 'info' },
  { label: 'Inne', value: 'other' },
]

const transitKinds = new Set(['bus', 'tram', 'train', 'metro'])

/**
 * Lat/lng pair with a clickable map picker underneath (admin UI only). The picker reads and
 * writes the sibling `lat`/`lng` fields, so the stored data stays two plain numbers.
 */
export const locationField = (label = 'Lokalizacja'): GroupField => ({
  name: 'location',
  type: 'group',
  label,
  admin: { hideGutter: true },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'lat',
          type: 'number',
          label: 'Szerokość (lat)',
          min: -90,
          max: 90,
          admin: { width: '50%', step: 0.000001 },
        },
        {
          name: 'lng',
          type: 'number',
          label: 'Długość (lng)',
          min: -180,
          max: 180,
          admin: { width: '50%', step: 0.000001 },
        },
      ],
    },
    {
      name: 'picker',
      type: 'ui',
      admin: {
        components: {
          Field: '@/blocks/Dashboard/admin/LocationPicker#LocationPicker',
        },
      },
    },
  ],
})

const linesField: Field = {
  name: 'lines',
  type: 'array',
  label: 'Linie',
  labels: { singular: 'Linia', plural: 'Linie' },
  admin: {
    description: 'Pokazywane po najechaniu na przystanek.',
    condition: (_, siblingData) => transitKinds.has(siblingData?.kind),
    initCollapsed: true,
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'number',
          type: 'text',
          label: 'Numer linii',
          required: true,
          admin: { width: '25%' },
        },
        {
          name: 'type',
          type: 'select',
          label: 'Rodzaj',
          defaultValue: 'day',
          options: [
            { label: 'Dzienna', value: 'day' },
            { label: 'Nocna', value: 'night' },
            { label: 'Przyspieszona / ekspres', value: 'express' },
            { label: 'Podmiejska / regionalna', value: 'regional' },
          ],
          admin: { width: '30%' },
        },
        {
          name: 'direction',
          type: 'text',
          label: 'Kierunek',
          admin: { width: '45%' },
        },
      ],
    },
  ],
}

export const interactiveMapField: GroupField = {
  name: 'map',
  type: 'group',
  label: 'Interaktywna mapa',
  admin: {
    condition: (_, siblingData) => siblingData?.mainMedia?.type === 'interactive',
  },
  fields: [
    {
      name: 'venue',
      type: 'group',
      label: 'Miejsce wydarzenia (hotel)',
      admin: {
        description:
          'Główny punkt mapy. Kliknij na mapie albo przeciągnij znacznik, żeby zmienić lokalizację.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'name',
              type: 'text',
              label: 'Nazwa',
              defaultValue: 'Hotel',
              admin: { width: '50%' },
            },
            {
              name: 'address',
              type: 'text',
              label: 'Adres',
              admin: { width: '50%' },
            },
          ],
        },
        locationField(),
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'zoom',
          type: 'number',
          label: 'Maksymalne przybliżenie',
          defaultValue: 16,
          min: 3,
          max: 19,
          admin: {
            width: '50%',
            description: 'Mapa dopasowuje widok do wszystkich znaczników, ale nie przybliża bardziej.',
          },
        },
        {
          name: 'jakdojadeCity',
          type: 'text',
          label: 'Miasto w Jakdojade',
          admin: {
            width: '50%',
            placeholder: 'np. warszawa, krakow, wroclaw',
            description: 'Fragment adresu jakdojade.pl/<miasto>/… Bez tego linki do Jakdojade są ukryte.',
          },
        },
      ],
    },
    {
      name: 'places',
      type: 'array',
      label: 'Znaczniki',
      labels: { singular: 'Znacznik', plural: 'Znaczniki' },
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: '@/blocks/Dashboard/admin/PlaceRowLabel#PlaceRowLabel',
        },
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'kind',
              type: 'select',
              label: 'Rodzaj',
              required: true,
              defaultValue: 'bus',
              options: placeKindOptions,
              admin: { width: '35%' },
            },
            {
              name: 'name',
              type: 'text',
              label: 'Nazwa',
              required: true,
              admin: { width: '65%' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'distance',
              type: 'text',
              label: 'Odległość / czas',
              admin: { width: '35%', placeholder: 'np. 4 min pieszo' },
            },
            {
              name: 'description',
              type: 'textarea',
              label: 'Opis',
              admin: { width: '65%', rows: 2 },
            },
          ],
        },
        locationField(),
        linesField,
        {
          type: 'row',
          fields: [
            {
              name: 'jakdojade',
              type: 'select',
              label: 'Link do Jakdojade',
              defaultValue: 'none',
              options: [
                { label: 'Brak', value: 'none' },
                { label: 'Trasa stąd do hotelu', value: 'toVenue' },
                { label: 'Trasa z hotelu tutaj', value: 'fromVenue' },
              ],
              admin: { width: '35%' },
            },
            {
              name: 'link',
              type: 'text',
              label: 'Dodatkowy link',
              admin: {
                width: '40%',
                placeholder: 'https://…',
                description: 'Np. rezerwacja parkingu albo rozkład przystanku w Jakdojade.',
              },
            },
            {
              name: 'linkLabel',
              type: 'text',
              label: 'Tekst linku',
              admin: { width: '25%', placeholder: 'Więcej' },
            },
          ],
        },
      ],
    },
  ],
}
