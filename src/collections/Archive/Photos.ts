import type { Access, CollectionBeforeChangeHook, CollectionConfig } from 'payload'

import { adminGroups } from '@/admin/groups'
import { authenticated } from '@/access/authenticated'
import { DEFAULT_LICENSE, licenseOptions } from '@/archive/licenses'
import { uploadCacheHeaders, uploadDir } from '@/utilities/storageDir'
import { revalidateArchive, revalidateArchiveDelete } from './hooks'

const webp = { format: 'webp', options: { quality: 80 } } as const

/** Hidden photos (taken down on request) disappear from the site, including their files. */
export const visibleToPublic: Access = ({ req: { user } }) =>
  user ? true : { hidden: { not_equals: true } }

/**
 * Fills author and licence from the album (then from the author's default), and stores a tiny
 * blurred preview shown while the photo loads.
 */
const fillDefaults: CollectionBeforeChangeHook = async ({ data, req, operation, originalDoc }) => {
  const albumId =
    typeof data.album === 'object' && data.album ? data.album.id : (data.album ?? originalDoc?.album)

  if ((!data.author || !data.license) && albumId) {
    const album = await req.payload.findByID({
      collection: 'albums',
      id: albumId,
      depth: 0,
      overrideAccess: true,
      disableErrors: true,
      select: { author: true, defaultLicense: true },
      req,
    })
    if (!data.author && album?.author) data.author = album.author
    if (!data.license && album?.defaultLicense) data.license = album.defaultLicense
  }

  if (!data.license && data.author) {
    const authorId = typeof data.author === 'object' ? data.author.id : data.author
    const author = await req.payload.findByID({
      collection: 'contributors',
      id: authorId,
      depth: 0,
      overrideAccess: true,
      disableErrors: true,
      select: { defaultLicense: true },
      req,
    })
    if (author?.defaultLicense) data.license = author.defaultLicense
  }
  if (!data.license) data.license = DEFAULT_LICENSE

  // A new or replaced file: 16px blurred WebP as a data URI (~300 B), drawn under the image.
  const file = req.file as { data?: Buffer } | undefined
  if (file?.data && (operation === 'create' || file.data.length)) {
    try {
      const sharp = (await import('sharp')).default
      const buf = await sharp(file.data).rotate().resize(16, 16, { fit: 'inside' }).webp({ quality: 40 }).toBuffer()
      data.lqip = `data:image/webp;base64,${buf.toString('base64')}`
    } catch (error) {
      req.payload.logger.warn({ err: error }, 'photos: could not build the blurred preview')
    }
  }

  return data
}

/**
 * Archive photos. Kept apart from `media` because there can be thousands of them, they need
 * other sizes (instax prints), and each one carries a required author and licence.
 * Files go to `<STORAGE_DIR>/photos`. EXIF (with GPS) is dropped when sharp re-encodes to WebP.
 */
export const Photos: CollectionConfig<'photos'> = {
  slug: 'photos',
  labels: { singular: 'Zdjęcie z archiwum', plural: 'Zdjęcia z archiwum' },
  access: {
    create: authenticated,
    delete: authenticated,
    read: visibleToPublic,
    update: authenticated,
  },
  admin: {
    group: adminGroups.media,
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'album', 'author', 'license', 'hidden'],
    description: 'Zdjęcia z poprzednich edycji. Najwygodniej wgrywać je z poziomu albumu.',
  },
  defaultSort: ['sortOrder', 'createdAt'],
  defaultPopulate: {
    alt: true,
    album: true,
    author: true,
    license: true,
    lqip: true,
    width: true,
    height: true,
    url: true,
    filename: true,
    updatedAt: true,
    sizes: true,
    takenAt: true,
    focalX: true,
    focalY: true,
  },
  fields: [
    {
      name: 'album',
      type: 'relationship',
      relationTo: 'albums',
      label: 'Album',
      required: true,
      index: true,
    },
    {
      name: 'alt',
      type: 'text',
      label: 'Opis zdjęcia (alt)',
      localized: true,
      admin: { description: 'Co widać na zdjęciu. Puste = tytuł albumu i autor.' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'author',
          type: 'relationship',
          relationTo: 'contributors',
          label: 'Autor',
          admin: { width: '50%', description: 'Puste = autor albumu.' },
        },
        {
          name: 'license',
          type: 'select',
          label: 'Licencja',
          options: licenseOptions,
          admin: { width: '50%', description: 'Puste = licencja albumu albo autora.' },
        },
      ],
    },
    {
      name: 'takenAt',
      type: 'date',
      label: 'Data zdjęcia',
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'sortOrder',
      type: 'number',
      label: 'Kolejność',
      defaultValue: 0,
      index: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'featured',
      type: 'checkbox',
      label: 'Wyróżnione',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Trafia na wierzch kupki i do zarysu edycji.' },
    },
    {
      name: 'hidden',
      type: 'checkbox',
      label: 'Zdjęte z publikacji',
      defaultValue: false,
      index: true,
      admin: { position: 'sidebar', description: 'Np. na prośbę osoby ze zdjęcia. Plik przestaje być dostępny.' },
    },
    {
      name: 'lqip',
      type: 'text',
      admin: { hidden: true, readOnly: true },
    },
  ],
  hooks: {
    beforeChange: [fillDefaults],
    afterChange: [revalidateArchive],
    afterDelete: [revalidateArchiveDelete],
  },
  upload: {
    staticDir: uploadDir('photos'),
    modifyResponseHeaders: uploadCacheHeaders,
    adminThumbnail: 'thumb',
    focalPoint: true,
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/heic', 'image/heif'],
    formatOptions: webp,
    resizeOptions: { width: 2560, height: 2560, fit: 'inside', withoutEnlargement: true },
    imageSizes: [
      // Instax mini window is 46 × 62 mm: prints are cropped around the focal point.
      { name: 'instaxSm', width: 320, height: 431, formatOptions: webp },
      { name: 'instax', width: 480, height: 647, formatOptions: webp },
      { name: 'thumb', width: 320, withoutEnlargement: true, formatOptions: webp },
      { name: 'medium', width: 960, withoutEnlargement: true, formatOptions: webp },
      { name: 'large', width: 1600, withoutEnlargement: true, formatOptions: webp },
    ],
  },
}
