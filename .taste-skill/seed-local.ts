/**
 * LOCAL-ONLY seed: builds a Fuzzler home page that mirrors reference/Fuzzler.html
 * so the frontend can be rendered and measured against a throwaway local Postgres.
 * Run: NODE_ENV=development bun run payload run .taste-skill/seed-local.ts
 */
import { getPayload } from 'payload'
import config from '../src/payload.config'
import path from 'path'
import fs from 'fs'

const root = path.resolve(import.meta.dirname, '..')

const p = (text: string) => ({
  root: {
    type: 'root',
    format: '' as const,
    indent: 0,
    version: 1,
    direction: 'ltr' as const,
    children: [
      {
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        textFormat: 0,
        children: [{ type: 'text', text, format: 0, style: '', mode: 'normal', detail: 0, version: 1 }],
      },
    ],
  },
})

const link = (label: string, url: string, appearance: 'default' | 'outline' = 'default') => ({
  type: 'custom' as const,
  url,
  label,
  appearance,
})

async function main() {
  if (!process.env.DATABASE_URL?.includes('localhost')) throw new Error('Refusing: DATABASE_URL is not local')
  if (process.env.GCS_BUCKET) throw new Error('Refusing: GCS_BUCKET is set')

  const payload = await getPayload({ config })

  for (const c of ['pages', 'posts', 'media', 'categories'] as const) {
    await payload.delete({ collection: c, where: { id: { exists: true } }, overrideAccess: true })
  }

  const upload = async (file: string, alt: string) => {
    const data = fs.readFileSync(file)
    return payload.create({
      collection: 'media',
      data: { alt },
      file: { data, mimetype: file.endsWith('.png') ? 'image/png' : 'image/webp', name: path.basename(file), size: data.length },
    })
  }

  const mascot = await upload(path.join(root, 'reference/assets/sygnet.png'), 'Fuzzler mascot')
  const postImgs = await Promise.all(
    ['image-post1.webp', 'image-post2.webp', 'image-post3.webp'].map((f, i) =>
      upload(path.join(root, 'src/endpoints/seed', f), `News ${i + 1}`),
    ),
  )

  const cats = await Promise.all(
    [
      { title: 'Program', badgeColor: 'orange' },
      { title: 'Panel', badgeColor: 'green' },
      { title: 'Hotel', badgeColor: 'white' },
    ].map((data) => payload.create({ collection: 'categories', data: data as any })),
  )

  const posts = [
    ['Nowy punkt programu: Ognisko', 'Sobotni wieczór dorzucamy do programu wspólne ognisko z kiełbaskami i kocem.'],
    ['Yuki dołącza do paneli', 'Yuki opowie o tym, jak zaczynał z fursuitem w 2014.'],
    ['Pokoje 2- i 3-osobowe ruszyły', 'Otworzyliśmy zapisy na konkretne pokoje. Dwójki idą szybko.'],
  ]
  for (const [i, [title, excerpt]] of posts.entries()) {
    await payload.create({
      collection: 'posts',
      context: { disableRevalidate: true },
      data: {
        title,
        slug: `post-${i + 1}`,
        _status: 'published',
        heroImage: postImgs[i].id,
        categories: [cats[i].id],
        excerpt,
        content: p(excerpt),
        publishedAt: new Date(2026, 6, 14 - i * 6).toISOString(),
      } as any,
    })
  }

  await payload.updateGlobal({
    slug: 'header',
    context: { disableRevalidate: true },
    data: {
      logoType: 'text',
      logoText: 'Fuzzler',
      navItems: [
        { link: link('Cennik', '/#cennik') },
        { link: link('Program', '/#program') },
        { link: link('Lokalizacja', '/#lokalizacja') },
        { link: link('Wieści', '/posts') },
        { link: link('FAQ', '/#faq') },
      ],
      cta: { enabled: true, link: link('Zapisz się', '/#cennik') },
    } as any,
  })

  await payload.updateGlobal({
    slug: 'footer',
    context: { disableRevalidate: true },
    data: {
      logoType: 'text',
      logoText: 'Fuzzler',
      logoSubtext: 'Edycja 2026',
      description: 'Furr MeetUp · chill, integracja i futrzaki. Trzy dni offline w Górach Świętokrzyskich.',
      columns: [
        { label: 'Event', navItems: [{ link: link('Cennik', '/#cennik') }, { link: link('Program', '/#program') }, { link: link('FAQ', '/#faq') }] },
        { label: 'Pomoc', navItems: [{ link: link('Regulamin', '/regulamin') }, { link: link('Code of Conduct', '/coc') }] },
      ],
      copyright: '© 2026 Fuzzler · Furr MeetUp',
    } as any,
  })

  await payload.create({
    collection: 'pages',
    context: { disableRevalidate: true },
    data: {
      title: 'Home',
      slug: 'home',
      _status: 'published',
      hero: {
        type: 'home',
        eyebrow: 'Furr MeetUp · Edycja 03 · Wrzesień 2026',
        titleType: 'text',
        homeTitle: 'FUZZLER',
        richText: p('Chill, integracja i futrzaki. Trzy dni offline z ludźmi, których kojarzysz tylko z nicków na Telegramie.'),
        meta: [{ label: '4–6 września' }, { label: 'Hotel Ameliówka' }, { label: 'Mąchocice Kapitulne' }],
        stats: [
          { label: 'Dni', value: '3', suffix: '/full' },
          { label: 'Paneli', value: '12', suffix: '+' },
          { label: 'Uczestników', value: '120', suffix: 'cap' },
        ],
        links: [{ link: link('Zapisz się', '/#cennik') }, { link: link('Zobacz program', '/#program', 'outline') }],
        homeArt: {
          image: mascot.id,
          tags: [
            { label: '★ Edycja 2026', color: 'green', rotation: -6 },
            { label: 'Hotel Ameliówka', color: 'orange', rotation: 5 },
            { label: '3 dni / 2 noce', color: 'white', rotation: -3 },
          ],
        },
      },
      layout: [
        {
          blockType: 'marquee',
          items: ['FUZZLER', '04.09', '05.09', '06.09', 'AMELIÓWKA', 'CHILL · INTEGRACJA · FUTRZAKI'].map((text) => ({ text })),
          colorScheme: 'orange',
        },
        {
          blockType: 'features',
          anchor: 'atrakcje',
          tagline: '// 01 — Czemu warto przyjechać',
          title: 'Trzy dni, trzy powody',
          description: 'Bez wielkiej sceny i głośnej muzyki — za to z kiełbaskami, panelami z pasją i nockami przy ognisku.',
          features: [
            { icon: 'Users', title: 'Integracja', description: 'Odłóż telefon i pogadaj z ludźmi, których kojarzysz tylko z nicków na Telegramie.', footerLeft: '// face-to-face', color: 'purple' },
            { icon: 'Mic', title: 'Panele', description: 'Panele prowadzone przez ludzi z pasją. Bez sztywnej atmosfery wykładowej.', footerLeft: '// 12 prelegentów', color: 'brown' },
            { icon: 'Flame', title: 'Chill', description: 'Chill i ognisko pod gołym niebem. Karaoke z kiełbaskami, luźny klimat, zero presji.', footerLeft: '// 24/7 ognisko', color: 'green' },
          ],
        },
        { blockType: 'postsArchive', tagline: '// 02 — Co nowego', title: 'Wieści', limit: 3 },
        {
          blockType: 'pricing',
          anchor: 'cennik',
          tagline: '// 03 — Akredytacja & Nocleg',
          title: 'Cennik',
          description: 'Dwa progi, jeden wybór: wpadasz na luzie albo wspierasz event jako sponsor.',
          plans: [
            { name: 'Casual', price: '100', color: 'white' },
            { name: 'Sponsor', price: '200', badge: '★ Sponsor', color: 'orange' },
          ],
          rows: [
            { name: 'Identyfikator', checks: [{ checked: true }, { checked: true }] },
            { name: 'Smycz', checks: [{ checked: true }, { checked: true }] },
            { name: 'Naszywka', description: 'Haftowana naszywka z maskotką edycji 2026, do przyszycia albo na rzep.', checks: [{ checked: false }, { checked: true }] },
            { name: 'Mała niespodzianka', checks: [{ checked: false }, { checked: true }] },
          ],
          hotelCard: {
            title: 'Hotel Ameliówka',
            address: 'Mąchocice Kapitulne',
            price: '460 zł',
            priceSuffix: '/ os.',
            details: [{ text: 'Dwa noclegi w wybranym pokoju' }, { text: 'Śniadania, grill, obiadokolacja' }],
          },
          packageType: 'card',
          packageCard: { tagline: '// w pakiecie', title: 'Akredytacja + Nocleg', description: 'Wybierasz tier akredytacji osobno, hotel osobno.' },
          link: link('Zapisz się', '/#cennik'),
        },
        {
          blockType: 'countdown',
          title: '// presale otwiera się za',
          endDate: '2026-12-20T18:00:00.000Z',
          limitText: '// limit miejsc: 120',
          layout: 'side',
          showNotifyButton: true,
          notifyButton: link('Powiadom mnie', 'https://t.me/fuzzler'),
        },
        {
          blockType: 'dashboard',
          anchor: 'lokalizacja',
          tagline: '// 05 — Gdzie się spotkamy',
          title: 'Lokalizacja',
          description: 'Hotel położony jest na zboczu góry, otoczony lasami.',
          mainMedia: { type: 'map', mapUrl: 'https://www.openstreetmap.org/export/embed.html?bbox=20.75%2C50.85%2C20.85%2C50.9&layer=mapnik', title: 'Hotel Ameliówka' },
          stat1: { title: 'Total days', value: '3 days', color: 'orange' },
          stat2: { title: 'Prelegenci', value: '12 osób', color: 'purple' },
          infoCard: { title: 'Hotel Ameliówka', content: 'Mąchocice Kapitulne · 12 km od Kielc' },
          featuresTagline: '// dojazd',
          features: [
            { icon: 'Car', title: 'Samochodem', description: 'Bezpłatny parking pod samym hotelem.' },
            { icon: 'TrainFront', title: 'Pociąg / bus', description: 'Cel: dworzec w Kielcach.' },
            { icon: 'Users', title: 'Wspólny dojazd', description: 'Spytaj na grupie.' },
          ],
        },
        {
          blockType: 'faq',
          anchor: 'faq',
          tagline: '// 06 — Pytania',
          title: 'FAQ',
          questions: [
            { question: 'Czy mogę przyjechać tylko na jeden dzień?', answer: 'Jasne. W formularzu wybierasz dni.' },
            { question: 'Czy fursuit jest wymagany?', answer: 'Absolutnie nie.' },
            { question: 'Co z jedzeniem dla wegan?', answer: 'Hotel obsługuje opcje wege i wegan.' },
          ],
        },
        {
          blockType: 'eventBanner',
          metaLine: '// 04—06.09.2026 · Hotel Ameliówka',
          heading: 'Wpadnij na Furr MeetUp.',
          showCapacity: true,
          capacitySource: 'static',
          capacityLimit: 120,
          spotsRemaining: 47,
          button: link('Zapisz się', '/#cennik'),
        },
        {
          blockType: 'social',
          tagline: '// 07 — Social',
          title: 'Bądź na bieżąco',
          links: [
            { label: 'Telegram', subtext: '// kanał informacyjny', url: 'https://t.me/fuzzler', icon: 'telegram', color: 'purple' },
            { label: 'X / Twitter', subtext: '// @fuzzler_meet', url: 'https://x.com', icon: 'x', color: 'graphite' },
          ],
        },
      ],
    } as any,
  })

  payload.logger.info('Local seed done')
  process.exit(0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
