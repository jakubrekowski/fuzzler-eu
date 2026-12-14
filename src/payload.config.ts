import { postgresAdapter } from '@payloadcms/db-postgres'
import sharp from 'sharp'
import path from 'path'
import { buildConfig, PayloadRequest } from 'payload'
import { en } from '@payloadcms/translations/languages/en'
import { pl } from '@payloadcms/translations/languages/pl'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { Seasons } from './collections/Seasons'
import { Stickers } from './collections/Stickers'
import { Users } from './collections/Users'
import { Albums } from './collections/Archive/Albums'
import { Contributors } from './collections/Archive/Contributors'
import { Photos } from './collections/Archive/Photos'
import { Videos } from './collections/Archive/Videos'
import { Footer } from './Footer/config'
import { Header } from './Header/config'
import { SiteSettings } from './SiteSettings/config'
import { plugins } from './plugins'
import { defaultLexical } from '@/fields/defaultLexical'
import { getServerSideURL } from './utilities/getURL'
import { defaultLocale, localeLabels, locales } from './i18n/config'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    // Avoid hydration warnings from theme + browser extensions mutating <html> (e.g. LanguageTool).
    suppressHydrationWarning: true,
    components: {
      // The `BeforeLogin` component renders a message that you see while logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeLogin: ['@/components/BeforeLogin'],
      // The `BeforeDashboard` component renders the 'welcome' block that you see after logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeDashboard: ['@/components/BeforeDashboard'],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
    livePreview: {
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  // This config helps us configure global or default features that the other editors can inherit
  editor: defaultLexical,
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
    // Never let `next dev` sync the schema with drizzle push: on schema changes that move data
    // (e.g. localization moving columns into `*_locales` tables) push drops the old columns and
    // the content with them. Schema changes go through migrations only (`payload migrate`).
    // Opt in for a throwaway local DB with PAYLOAD_DEV_PUSH=true.
    push: process.env.PAYLOAD_DEV_PUSH === 'true',
  }),
  // Content locales. Layouts, heroes and SEO are localized as a whole, so every language can have
  // its own blocks; editors copy them between languages with the admin "Copy to locale" action.
  localization: {
    locales: locales.map((code) => ({ code, label: localeLabels[code] })),
    defaultLocale,
    fallback: true,
  },
  // Admin panel UI language (independent of the content locale).
  i18n: {
    supportedLanguages: { pl, en },
    fallbackLanguage: 'pl',
  },
  collections: [
    Pages,
    Posts,
    Seasons,
    Albums,
    Photos,
    Videos,
    Contributors,
    Categories,
    Media,
    Stickers,
    Users,
  ],
  cors: [getServerSideURL()].filter(Boolean),
  globals: [Header, Footer, SiteSettings],
  plugins,
  secret: process.env.PAYLOAD_SECRET || 'fallback-secret-for-build-purposes-only',
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        // Allow logged in users to execute this endpoint (default)
        if (req.user) return true

        const secret = process.env.CRON_SECRET
        if (!secret) return false

        // If there is no logged in user, then check
        // for the Vercel Cron secret to be present as an
        // Authorization header:
        const authHeader = req.headers.get('authorization')
        return authHeader === `Bearer ${secret}`
      },
    },
    tasks: [],
  },
})
