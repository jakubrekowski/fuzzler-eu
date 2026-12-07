import type { CollectionSlug, GlobalSlug, Payload, PayloadRequest, File } from 'payload'

import { contactForm as contactFormData } from './contact-form'
import { contact as contactPageData } from './contact-page'
import { home } from './home'
import { image1 } from './image-1'
import { image2 } from './image-2'
import { imageHero1 } from './image-hero-1'
import { post1 } from './post-1'
import { post2 } from './post-2'
import { post3 } from './post-3'
import { exampleScheduleFile } from './schedule'

const collections: CollectionSlug[] = [
  'categories',
  'media',
  'pages',
  'posts',
  'forms',
  'form-submissions',
  'search',
]

const globals: GlobalSlug[] = ['header', 'footer', 'site-settings']

const categories: { title: string; badgeColor: 'orange' | 'red' | 'purple' | 'green' | 'white' | 'cream' }[] = [
  { title: 'Technology', badgeColor: 'purple' },
  { title: 'News', badgeColor: 'red' },
  { title: 'Finance', badgeColor: 'green' },
  { title: 'Design', badgeColor: 'cream' },
  { title: 'Software', badgeColor: 'orange' },
  { title: 'Engineering', badgeColor: 'white' },
]

// Next.js revalidation errors are normal when seeding the database without a server running
// i.e. running `yarn seed` locally instead of using the admin UI within an active app
// The app is not running to revalidate the pages and so the API routes are not available
// These error messages can be ignored: `Error hitting revalidate route for...`
/** Demo content (the original template seed). The default seed is the fuzzler.social snapshot. */
export const seedDemo = async ({
  payload,
  req,
}: {
  payload: Payload
  req: PayloadRequest
}): Promise<void> => {
  payload.logger.info('Seeding database...')

  // we need to clear the media directory before seeding
  // as well as the collections and globals
  // this is because while `yarn seed` drops the database
  // the custom `/api/seed` endpoint does not
  payload.logger.info(`— Clearing collections and globals...`)

  // clear the database
  await Promise.all(
    globals.map((global) =>
      payload.updateGlobal({
        slug: global,
        // The header CTA is enabled by default and then requires a link.
        data: (global === 'header' ? { cta: { enabled: false } } : {}) as Record<string, never>,
        depth: 0,
        context: {
          disableRevalidate: true,
        },
      }),
    ),
  )

  // Sequential: clearing related tables in parallel deadlocks on their foreign keys.
  for (const collection of collections) {
    await payload.db.deleteMany({ collection, req, where: {} })
  }

  for (const collection of collections) {
    if (payload.collections[collection].config.versions) {
      await payload.db.deleteVersions({ collection, req, where: {} })
    }
  }

  payload.logger.info(`— Seeding demo author and user...`)

  await payload.delete({
    collection: 'users',
    depth: 0,
    where: {
      email: {
        equals: 'demo-author@example.com',
      },
    },
  })

  payload.logger.info(`— Seeding media...`)

  const [image1Buffer, image2Buffer, image3Buffer, hero1Buffer] = await Promise.all([
    fetchFileByURL(
      'https://raw.githubusercontent.com/payloadcms/payload/refs/heads/3.x/templates/website/src/endpoints/seed/image-post1.webp',
    ),
    fetchFileByURL(
      'https://raw.githubusercontent.com/payloadcms/payload/refs/heads/3.x/templates/website/src/endpoints/seed/image-post2.webp',
    ),
    fetchFileByURL(
      'https://raw.githubusercontent.com/payloadcms/payload/refs/heads/3.x/templates/website/src/endpoints/seed/image-post3.webp',
    ),
    fetchFileByURL(
      'https://raw.githubusercontent.com/payloadcms/payload/refs/heads/3.x/templates/website/src/endpoints/seed/image-hero1.webp',
    ),
  ])

  const [demoAuthor, image1Doc, image2Doc, image3Doc, imageHomeDoc] = await Promise.all([
    payload.create({
      collection: 'users',
      data: {
        name: 'Demo Author',
        email: 'demo-author@example.com',
        password: 'password',
      },
    }),
    payload.create({
      collection: 'media',
      data: image1,
      file: image1Buffer,
    }),
    payload.create({
      collection: 'media',
      data: image2,
      file: image2Buffer,
    }),
    payload.create({
      collection: 'media',
      data: image2,
      file: image3Buffer,
    }),
    payload.create({
      collection: 'media',
      data: imageHero1,
      file: hero1Buffer,
    }),
    categories.map((category) =>
      payload.create({
        collection: 'categories',
        data: {
          title: category.title,
          slug: category.title,
          badgeColor: category.badgeColor,
        },
      }),
    ),
  ])

  const scheduleDoc = await payload.create({
    collection: 'media',
    data: { alt: 'Przykładowy program Fuzzlera (JSON)' },
    file: exampleScheduleFile(),
  })

  payload.logger.info(`— Seeding posts...`)

  // Do not create posts with `Promise.all` because we want the posts to be created in order
  // This way we can sort them by `createdAt` or `publishedAt` and they will be in the expected order
  const post1Doc = await payload.create({
    collection: 'posts',
    depth: 0,
    context: {
      disableRevalidate: true,
    },
    data: post1({ heroImage: image1Doc, blockImage: image2Doc, author: demoAuthor }),
  })

  const post2Doc = await payload.create({
    collection: 'posts',
    depth: 0,
    context: {
      disableRevalidate: true,
    },
    data: post2({ heroImage: image2Doc, blockImage: image3Doc, author: demoAuthor }),
  })

  const post3Doc = await payload.create({
    collection: 'posts',
    depth: 0,
    context: {
      disableRevalidate: true,
    },
    data: post3({ heroImage: image3Doc, blockImage: image1Doc, author: demoAuthor }),
  })

  // update each post with related posts
  await payload.update({
    id: post1Doc.id,
    collection: 'posts',
    data: {
      relatedPosts: [post2Doc.id, post3Doc.id],
    },
  })
  await payload.update({
    id: post2Doc.id,
    collection: 'posts',
    data: {
      relatedPosts: [post1Doc.id, post3Doc.id],
    },
  })
  await payload.update({
    id: post3Doc.id,
    collection: 'posts',
    data: {
      relatedPosts: [post1Doc.id, post2Doc.id],
    },
  })

  payload.logger.info(`— Seeding contact form...`)

  const contactForm = await payload.create({
    collection: 'forms',
    depth: 0,
    data: contactFormData,
  })

  payload.logger.info(`— Seeding pages...`)

  const [_, contactPage] = await Promise.all([
    payload.create({
      collection: 'pages',
      depth: 0,
      data: home({ heroImage: imageHomeDoc, metaImage: image2Doc, scheduleFile: scheduleDoc }),
    }),
    payload.create({
      collection: 'pages',
      depth: 0,
      data: contactPageData({ contactForm: contactForm }),
    }),
  ])

  payload.logger.info(`— Seeding globals...`)

  await Promise.all([
    payload.updateGlobal({
      slug: 'header',
      data: {
        navItems: [
          {
            link: {
              type: 'custom',
              label: 'Posts',
              url: '/posts',
            },
          },
          {
            link: {
              type: 'reference',
              label: 'Contact',
              reference: {
                relationTo: 'pages',
                value: contactPage.id,
              },
            },
          },
        ],
        cta: {
          enabled: true,
          link: { type: 'custom', label: 'Zapisz się', url: '#zapis' },
        },
      },
    }),
    payload.updateGlobal({
      slug: 'footer',
      data: {
        logoType: 'text',
        logoText: 'Fuzzler',
        logoSubtext: 'FUZZLER\nEDYCJA 2026',
        description: 'Furr MeetUp · chill, integracja i futrzaki. Trzy dni offline w Górach Świętokrzyskich. Edycja 2026.',
        columns: [
          {
            label: 'Event',
            navItems: [
              { link: { type: 'custom', label: 'Cennik', url: '#cennik' } },
              { link: { type: 'custom', label: 'Program', url: '#program' } },
              { link: { type: 'custom', label: 'Lokalizacja', url: '#lokalizacja' } },
              { link: { type: 'custom', label: 'FAQ', url: '#faq' } },
            ],
          },
          {
            label: 'Społeczność',
            navItems: [
              { link: { type: 'custom', label: 'Telegram · kanał', url: '#' } },
              { link: { type: 'custom', label: 'Telegram · grupa', url: '#' } },
              { link: { type: 'custom', label: 'X / Twitter', url: '#' } },
            ],
          },
          {
            label: 'Pomoc',
            navItems: [
              { link: { type: 'custom', label: 'Regulamin', url: '#' } },
              { link: { type: 'custom', label: 'Polityka prywatności', url: '#' } },
            ],
          },
        ],
        socialLinks: [
          {
            label: 'Telegram',
            icon: 'telegram',
            link: {
              type: 'custom',
              label: 'Telegram',
              url: '#',
            },
          },
          {
            label: 'X',
            icon: 'x',
            link: {
              type: 'custom',
              label: 'X',
              url: '#',
            },
          },
          {
            label: 'Instagram',
            icon: 'instagram',
            link: {
              type: 'custom',
              label: 'Instagram',
              url: '#',
            },
          },
        ],
        copyright: '© 2026 Fuzzler · Furr MeetUp',
        creditNote: 'Made with ★ in Kielce',
      },
    }),
  ])

  payload.logger.info('Seeded database successfully!')
}

async function fetchFileByURL(url: string): Promise<File> {
  const res = await fetch(url, {
    credentials: 'include',
    method: 'GET',
  })

  if (!res.ok) {
    throw new Error(`Failed to fetch file from ${url}, status: ${res.status}`)
  }

  const data = await res.arrayBuffer()

  return {
    name: url.split('/').pop() || `file-${Date.now()}`,
    data: Buffer.from(data),
    mimetype: `image/${url.split('.').pop()}`,
    size: data.byteLength,
  }
}

export { seedFuzzlerSocial as seed } from './fuzzler-social'
