import type { Payload, PayloadRequest, RequiredDataFromCollectionSlug } from 'payload'

import { defaultLocale } from '@/i18n/config'
import type { CallToActionBlock, Header, Media, Page } from '@/payload-types'

import { exampleScheduleFile } from '../schedule'

/**
 * Extra demo content on top of the fuzzler.social snapshot: a few published pages that use the
 * page blocks and hero types the production pages don't, a couple of blocks added to the home
 * page and the new pages in the header menu. Runs after the snapshot (including globals) is in.
 *
 * Copy is Polish (default locale). Media are picked from the snapshot's images by file name, with
 * a fallback to any image, so the step survives a refreshed snapshot.
 */

type PageData = RequiredDataFromCollectionSlug<'pages'>
type Block = Page['layout'][number]
type RichText = NonNullable<CallToActionBlock['richText']>
type LexicalNode = RichText['root']['children'][number]

// --- Lexical helpers -------------------------------------------------------------------------

const text = (value: string, bold = false): LexicalNode => ({
  type: 'text',
  detail: 0,
  format: bold ? 1 : 0,
  mode: 'normal',
  style: '',
  text: value,
  version: 1,
})

const paragraph = (...children: (string | LexicalNode)[]): LexicalNode => ({
  type: 'paragraph',
  children: children.map((child) => (typeof child === 'string' ? text(child) : child)),
  direction: 'ltr',
  format: '',
  indent: 0,
  textFormat: 0,
  version: 1,
})

const heading = (tag: 'h1' | 'h2' | 'h3' | 'h4', value: string): LexicalNode => ({
  type: 'heading',
  children: [text(value)],
  direction: 'ltr',
  format: '',
  indent: 0,
  tag,
  version: 1,
})

const richText = (...children: LexicalNode[]): RichText => ({
  root: {
    type: 'root',
    children,
    direction: 'ltr',
    format: '',
    indent: 0,
    version: 1,
  },
})

const customLink = (label: string, url: string, appearance: 'default' | 'outline' = 'default') => ({
  type: 'custom' as const,
  url,
  label,
  appearance,
  newTab: /^https?:/.test(url),
})

// --- Content ---------------------------------------------------------------------------------

const REGISTRATION_URL = 'https://app.fuzzler.social/'
/** Registration for the 2027 edition (countdown target). */
const REGISTRATION_OPENS = '2027-03-01T17:00:00.000Z'
const VENUE_LINE = '2027 · HOTEL AMELIÓWKA · GÓRY ŚWIĘTOKRZYSKIE'

type Images = {
  pick: (needle: string) => number
  list: (needles: string[]) => number[]
}

const programPage = ({ scheduleFile }: { scheduleFile: number }): PageData => ({
  title: 'Program',
  slug: 'program',
  _status: 'published',
  hero: {
    type: 'subPage',
    eyebrow: '// TRZY DNI OFFLINE',
    richText: richText(
      heading('h1', 'CO SIĘ [[DZIEJE]]'),
      paragraph('Panele, warsztaty, ognisko i potańcówka. Reszta czasu to chill i gadanie z futrzakami.'),
    ),
    links: [{ link: customLink('Zobacz cennik', '/cennik', 'outline') }],
  },
  layout: [
    {
      blockType: 'countdown',
      blockName: 'Odliczanie do rejestracji',
      layout: 'center',
      size: 'big',
      anchor: 'odliczanie',
      title: 'REJESTRACJA NA FUZZLER 2027 RUSZA ZA',
      endDate: REGISTRATION_OPENS,
      limitText: 'LIMIT MIEJSC: 120',
      showNotifyButton: true,
      notifyButton: customLink('Daj znać na Telegramie', 'https://t.me/fuzzler_info'),
    },
    {
      blockType: 'schedule',
      blockName: 'Program',
      anchor: 'program',
      tagline: '// 01 — HARMONOGRAM',
      title: 'TRZY DNI [[PROGRAMU]]',
      description:
        'Przykładowy program na trzy dni. Kliknij punkt programu, żeby zobaczyć szczegóły i prowadzących.',
      dataSource: 'file',
      scheduleFile,
    },
    {
      blockType: 'content',
      blockName: 'Jak wygląda dzień',
      columns: [
        {
          size: 'half',
          richText: richText(
            heading('h3', 'Dzień na Fuzzlerze'),
            paragraph(
              'Rano śniadanie i kawa, potem panele i warsztaty. Po obiedzie konkursy, spacery po lesie i ',
              text('czas na nic', true),
              '. Wieczorem ognisko, karaoke albo potańcówka.',
            ),
          ),
        },
        {
          size: 'half',
          richText: richText(
            heading('h3', 'Chcesz coś poprowadzić?'),
            paragraph(
              'Masz pomysł na panel, warsztat albo grę? Napisz do nas, zanim zamkniemy program. Mile widziane rzeczy dziwne i niszowe.',
            ),
          ),
          enableLink: true,
          link: customLink('Napisz do nas', '/kontakt', 'outline'),
        },
      ],
    },
    {
      blockType: 'cta',
      blockName: 'Zapisz się',
      richText: richText(
        heading('h3', 'Brzmi jak Twój weekend?'),
        paragraph('Zapisy ruszają wiosną. Obserwuj kanał na Telegramie, żeby nie przegapić startu.'),
      ),
      links: [
        { link: customLink('Kanał na Telegramie', 'https://t.me/fuzzler_info') },
        { link: customLink('Cennik', '/cennik', 'outline') },
      ],
    },
  ],
  meta: {
    title: 'Program | Fuzzler',
    description: 'Program Fuzzlera: panele, warsztaty, ognisko i potańcówka. Trzy dni offline w Górach Świętokrzyskich.',
  },
})

const pricingPage = ({ images }: { images: Images }): PageData => ({
  title: 'Cennik',
  slug: 'cennik',
  _status: 'published',
  hero: {
    type: 'mediumImpact',
    media: images.pick('dsc02109'),
    richText: richText(
      heading('h1', 'Cennik'),
      paragraph('Akredytacja, nocleg i wyżywienie w jednym pakiecie. Bez ukrytych opłat, bez niespodzianek.'),
    ),
    links: [{ link: customLink('Zarejestruj się', REGISTRATION_URL) }],
  },
  layout: [
    {
      blockType: 'pricing',
      blockName: 'Pakiety',
      anchor: 'cennik',
      tagline: '// 01 — AKREDYTACJA & NOCLEG',
      title: 'CENNIK [[PAKIETÓW]]',
      description: 'Ceny za osobę za cały weekend. Pokoje przydzielamy według zgłoszeń, ze znajomymi śpisz razem.',
      plans: [
        { name: 'Akredytacja', price: '120 zł', color: 'white' },
        { name: 'Standard', price: '460 zł', badge: 'Najczęściej', color: 'orange' },
        { name: 'LUX', price: '660 zł', badge: 'Gruby kotlet', color: 'green' },
      ],
      rows: [
        {
          name: 'Wstęp na cały program',
          description: 'Panele, warsztaty, konkursy, ognisko i potańcówka.',
          checks: [{ checked: true }, { checked: true }, { checked: true }],
        },
        {
          name: 'Identyfikator i opaska',
          checks: [{ checked: true }, { checked: true }, { checked: true }],
        },
        {
          name: 'Dwa noclegi w hotelu',
          checks: [{ checked: false }, { checked: true }, { checked: true }],
        },
        {
          name: 'Pełne wyżywienie',
          description: 'Śniadania, obiady i kolacje w hotelowej stołówce.',
          checks: [{ checked: false }, { checked: true }, { checked: true }],
        },
        {
          name: 'Większy pokój',
          description: 'Więcej miejsca na fursuit i walizkę gadżetów.',
          checks: [{ checked: false }, { checked: false }, { checked: true }],
        },
      ],
      hotelCard: {
        image: images.pick('ameliowka'),
        title: 'Hotel Ameliówka',
        address: 'Mąchocice Kapitulne, Góry Świętokrzyskie',
        price: '110 zł',
        priceSuffix: '/ noc wcześniej',
        details: [
          { text: 'Wcześniejszy przyjazd zgłaszasz bezpośrednio do hotelu' },
          { text: 'Śniadanie w cenie' },
          { text: 'Parking na miejscu' },
        ],
      },
      packageType: 'card',
      packageCard: {
        tagline: '// W PAKIECIE',
        title: 'Wszystko na miejscu',
        description:
          'Śpisz, jesz i bawisz się w jednym ośrodku. Nie musisz nigdzie dojeżdżać, a las masz za oknem.',
      },
      link: customLink('Zarejestruj się', REGISTRATION_URL),
    },
    {
      blockType: 'faq',
      blockName: 'FAQ o płatnościach',
      anchor: 'faq-platnosci',
      tagline: '// 02 — PŁATNOŚCI',
      title: 'PYTANIA O [[KASĘ]]',
      questions: [
        {
          question: 'Czy mogę zapłacić w ratach?',
          answer: 'Tak. Pierwszą wpłatę robisz przy rejestracji, resztę najpóźniej miesiąc przed wydarzeniem.',
        },
        {
          question: 'Ile kosztuje Wilczy Bilet?',
          answer: 'Wejściówka dla psa lub kota kosztuje 60 zł. Kupisz ją w dziale „Bilety i Produkty”.',
        },
        {
          question: 'Czy mogę odsprzedać miejsce?',
          answer: 'Tak, napisz do nas. Przepiszemy rejestrację na inną osobę, która ukończyła 18 lat.',
        },
      ],
    },
    {
      blockType: 'eventBanner',
      blockName: 'Baner zapisów',
      metaLine: VENUE_LINE,
      heading: 'ZAREZERWUJ [[MIEJSCE]]',
      showCapacity: true,
      capacitySource: 'static',
      capacityLimit: 120,
      spotsRemaining: 120,
      showCheckIcon: true,
      button: { ...customLink('Zarejestruj się', REGISTRATION_URL) },
    },
  ],
  meta: {
    title: 'Cennik | Fuzzler',
    description: 'Ceny pakietów Fuzzlera: akredytacja, nocleg i wyżywienie w Hotelu Ameliówka.',
  },
})

const galleryPage = ({ images }: { images: Images }): PageData => ({
  title: 'Galeria',
  slug: 'galeria',
  _status: 'published',
  hero: {
    type: 'highImpact',
    media: images.pick('dsc02105'),
    richText: richText(
      heading('h1', 'Tak było'),
      paragraph('Ognisko, karaoke, futra i sporo śmiechu. Kilka kadrów z poprzedniej edycji.'),
    ),
    links: [
      { link: customLink('Program', '/program') },
      { link: customLink('Aktualności', '/posts', 'outline') },
    ],
  },
  layout: [
    {
      blockType: 'gallery',
      blockName: 'Zdjęcia z edycji 2026',
      layout: 'featured',
      images: images
        .list(['dsc02106', 'karaoke1', 'ognisko_1', 'kamila_rolak1', 'dsc02110', 'fuzzler_art_1'])
        .map((image) => ({ image })),
    },
    {
      blockType: 'content',
      blockName: 'O zdjęciach',
      columns: [
        {
          size: 'twoThirds',
          richText: richText(
            heading('h2', 'Zdjęcia robi nasz photo shark'),
            paragraph(
              'Jak zobaczysz kogoś wychylającego się zza drzewa, to robi zdjęcie. Nie chcesz być w kadrze? Powiedz mu albo przypnij do identyfikatora czerwoną kropkę.',
            ),
          ),
        },
        {
          size: 'oneThird',
          richText: richText(
            heading('h4', 'Masz swoje fotki?'),
            paragraph('Wrzuć je na grupę dyskusyjną, chętnie dodamy najlepsze do galerii.'),
          ),
          enableLink: true,
          link: customLink('Grupa na Telegramie', 'https://t.me/fuzzler_chat', 'outline'),
        },
      ],
    },
    {
      blockType: 'mediaBlock',
      blockName: 'Tapeta',
      media: images.pick('nowa_tapeta'),
      mediaSize: 'xlarge',
    },
    {
      blockType: 'gallery',
      blockName: 'Gadżety',
      layout: 'carousel',
      autoplay: true,
      autoplayInterval: 4,
      images: images
        .list(['pin_1', 'pin_2', 'dsc02202', 'dsc02206', 'brelokis', 'minia_wristbandy'])
        .map((image) => ({ image })),
    },
    {
      blockType: 'gallery',
      blockName: 'Mikrofutro',
      layout: 'masonry',
      images: images.list(['5.webp', '4.webp', '3.webp', 'mikrofutro_baner']).map((image) => ({ image })),
    },
  ],
  meta: {
    title: 'Galeria | Fuzzler',
    description: 'Zdjęcia z poprzednich edycji Fuzzlera.',
  },
})

const infoPage = ({ images, posts }: { images: Images; posts: number[] }): PageData => ({
  title: 'Informacje',
  slug: 'informacje',
  _status: 'published',
  hero: {
    type: 'lowImpact',
    richText: richText(
      heading('h1', 'Informacje i dojazd'),
      paragraph('Gdzie jest hotel, jak dojechać i co spakować. Wszystko, co warto wiedzieć przed wyjazdem.'),
    ),
  },
  layout: [
    {
      blockType: 'dashboard',
      blockName: 'Dojazd',
      anchor: 'dojazd',
      tagline: '// 01 — DOJAZD',
      title: 'JAK [[DOJECHAĆ]]',
      description: 'Hotel leży w lesie pod Kielcami. Z dworca weźmiesz taksówkę albo podwózkę od innych futrzaków.',
      mainMedia: { type: 'interactive', title: 'Hotel Ameliówka' },
      map: {
        venue: {
          name: 'Hotel Ameliówka',
          address: 'Mąchocice Kapitulne, 26-001 Masłów',
          location: { lat: 50.901, lng: 20.872 },
        },
        zoom: 14,
        jakdojadeCity: 'kielce',
        places: [
          {
            kind: 'train',
            name: 'Kielce (dworzec PKP)',
            distance: 'ok. 18 km',
            description: 'Najwygodniej pociągiem do Kielc, dalej taksówką lub busem.',
            location: { lat: 50.8733, lng: 20.6175 },
            jakdojade: 'toVenue',
          },
          {
            kind: 'bus',
            name: 'Kielce (dworzec autobusowy)',
            distance: 'ok. 18 km',
            location: { lat: 50.8739, lng: 20.6229 },
            jakdojade: 'toVenue',
          },
          {
            kind: 'parking',
            name: 'Parking hotelowy',
            distance: 'na miejscu',
            description: 'Bezpłatny dla gości hotelu.',
            location: { lat: 50.9006, lng: 20.8714 },
          },
        ],
      },
      stat1: { title: 'Od Kielc', value: '25 min', color: 'orange' },
      stat2: { title: 'Dni offline', value: '3', color: 'purple' },
      infoCard: {
        title: 'Wcześniejszy przyjazd',
        content: 'Zgłoś go bezpośrednio do hotelu: hotel@ameliowka.pl\n110 zł od osoby za noc, ze śniadaniem.',
      },
      featuresTagline: '// SPOSOBY DOJAZDU',
      features: [
        { icon: 'Train', title: 'Pociąg', description: 'Do Kielc z całej Polski' },
        { icon: 'Car', title: 'Auto', description: 'Parking przy hotelu' },
        { icon: 'Users', title: 'Carpooling', description: 'Szukaj ekipy na grupie' },
      ],
    },
    {
      blockType: 'features',
      blockName: 'Co spakować',
      anchor: 'co-spakowac',
      tagline: '// 02 — CO SPAKOWAĆ',
      title: 'NIE [[ZAPOMNIJ]]',
      description: 'Krótka lista rzeczy, które ratują weekend.',
      features: [
        {
          icon: 'IdCard',
          title: 'DOKUMENT',
          description: 'Przy rejestracji sprawdzamy wiek. Bez dowodu nie wydamy identyfikatora.',
          footerLeft: '// OBOWIĄZKOWO',
          color: 'purple',
        },
        {
          icon: 'Shirt',
          title: 'CIEPŁE UBRANIA',
          description: 'Wieczory przy ognisku w górach bywają chłodne, nawet we wrześniu.',
          footerLeft: '// OGNISKO',
          color: 'brown',
        },
        {
          icon: 'BatteryCharging',
          title: 'POWERBANK',
          description: 'Zasięg w lesie bywa kapryśny, a telefon i tak przyda się do zdjęć.',
          footerLeft: '// NA WSZELKI WYPADEK',
          color: 'green',
        },
      ],
    },
    {
      blockType: 'content',
      blockName: 'Zasady',
      columns: [
        {
          size: 'oneThird',
          richText: richText(heading('h3', 'Zasady'), paragraph('Krótko, bo wszyscy jesteśmy dorośli.')),
        },
        {
          size: 'twoThirds',
          richText: richText(
            paragraph(text('Tylko 18+. ', true), 'Udział mogą wziąć wyłącznie osoby pełnoletnie.'),
            paragraph(text('Szacunek. ', true), 'Pytaj, zanim przytulisz albo zrobisz komuś zdjęcie.'),
            paragraph(text('Cisza nocna w pokojach. ', true), 'Głośna zabawa przenosi się do sali albo na ognisko.'),
          ),
        },
      ],
    },
    {
      blockType: 'archive',
      blockName: 'Przydatne wpisy',
      introContent: richText(
        heading('h3', 'Przydatne wpisy'),
        paragraph('Kompendium wiedzy, rejestracja i sprawy hotelowe w jednym miejscu.'),
      ),
      ...(posts.length > 0
        ? {
            populateBy: 'selection' as const,
            selectedDocs: posts.map((value) => ({ relationTo: 'posts' as const, value })),
          }
        : { populateBy: 'collection' as const, relationTo: 'posts' as const, limit: 3 }),
    },
  ],
  meta: {
    title: 'Informacje i dojazd | Fuzzler',
    description: 'Jak dojechać do Hotelu Ameliówka, co spakować i jakie zasady obowiązują na Fuzzlerze.',
  },
})

const contactPage = ({ form }: { form: number }): PageData => ({
  title: 'Kontakt',
  slug: 'kontakt',
  _status: 'published',
  hero: { type: 'none' },
  layout: [
    {
      blockType: 'content',
      blockName: 'Nagłówek',
      columns: [
        {
          size: 'full',
          richText: richText(
            heading('h1', 'Napisz do nas'),
            paragraph('Pytania, pomysły na panel, współpraca albo po prostu „hej”. Odpisujemy zwykle w ciągu kilku dni.'),
          ),
        },
      ],
    },
    {
      blockType: 'formBlock',
      blockName: 'Formularz kontaktowy',
      form,
      enableIntro: true,
      introContent: richText(
        heading('h3', 'Formularz'),
        paragraph('Szybciej odpowiemy na Telegramie, ale mail też dochodzi.'),
      ),
    },
    {
      blockType: 'social',
      blockName: 'Social',
      tagline: '// GDZIE NAS ZNALEŹĆ',
      title: 'Wolisz [[Telegrama]]?',
      description: 'Najszybciej złapiesz nas na grupie dyskusyjnej.',
      links: [
        {
          label: 'Telegram',
          subtext: '// kanał informacyjny',
          url: 'https://t.me/fuzzler_info',
          icon: 'telegram',
          color: 'orange',
        },
        {
          label: 'Telegram',
          subtext: '// grupa dyskusyjna',
          url: 'https://t.me/fuzzler_chat',
          icon: 'telegram',
          color: 'orange',
        },
        { label: 'X', subtext: '// kiedyś twitter', url: 'https://x.com/fuzzler_social', icon: 'x', color: 'purple' },
      ],
    },
  ],
  meta: {
    title: 'Kontakt | Fuzzler',
    description: 'Skontaktuj się z organizatorami Fuzzlera.',
  },
})

const contactForm: RequiredDataFromCollectionSlug<'forms'> = {
  title: 'Formularz kontaktowy',
  submitButtonLabel: 'Wyślij',
  confirmationType: 'message',
  confirmationMessage: richText(
    heading('h2', 'Dzięki, wiadomość doszła!'),
    paragraph('Odezwiemy się najszybciej, jak się da.'),
  ),
  // No notification emails: a local seed shouldn't send mail.
  emails: [],
  fields: [
    { blockType: 'text', name: 'name', label: 'Nick', required: true, width: 50 },
    { blockType: 'email', name: 'email', label: 'Email', required: true, width: 50 },
    {
      blockType: 'select',
      name: 'topic',
      label: 'Temat',
      required: true,
      width: 100,
      options: [
        { label: 'Pytanie o wydarzenie', value: 'pytanie' },
        { label: 'Chcę poprowadzić panel', value: 'panel' },
        { label: 'Współpraca', value: 'wspolpraca' },
        { label: 'Coś innego', value: 'inne' },
      ],
    },
    { blockType: 'textarea', name: 'message', label: 'Wiadomość', required: true, width: 100 },
  ],
}

// --- Seeding ---------------------------------------------------------------------------------

export const seedShowcase = async ({ payload, req }: { payload: Payload; req: PayloadRequest }): Promise<void> => {
  payload.logger.info('— Seeding showcase pages...')
  const common = {
    req,
    locale: defaultLocale,
    depth: 0,
    overrideAccess: true,
    context: { disableRevalidate: true },
  } as const

  const media = await payload.find({
    ...common,
    collection: 'media',
    where: { mimeType: { like: 'image/' } },
    limit: 500,
    sort: 'id',
    pagination: false,
  })
  const imageDocs = media.docs as Media[]
  if (imageDocs.length === 0) {
    payload.logger.warn('No images in the media collection, skipping showcase pages.')
    return
  }
  let fallback = 0
  const pick = (needle: string): number => {
    const name = needle.toLowerCase()
    const match =
      imageDocs.find((doc) => doc.filename?.toLowerCase() === name) ??
      imageDocs.find((doc) => doc.filename?.toLowerCase().includes(name))
    return (match ?? imageDocs[fallback++ % imageDocs.length]).id
  }
  const images: Images = { pick, list: (needles) => [...new Set(needles.map(pick))] }

  const scheduleFile = await payload.create({
    ...common,
    collection: 'media',
    data: { alt: 'Przykładowy program Fuzzlera (JSON)' },
    file: exampleScheduleFile(),
  })

  const form = await payload.create({ ...common, collection: 'forms', data: contactForm })

  const usefulPosts = await payload.find({
    ...common,
    collection: 'posts',
    where: {
      slug: {
        in: ['kompendium-wiedzy-fuzzlerowicza', 'jak-sie-zarejestrowac', 'przyjazdy-wczesniej-strefa-planszowkowa'],
      },
    },
    limit: 3,
    pagination: false,
  })

  const pages: { data: PageData; nav?: string }[] = [
    { data: programPage({ scheduleFile: scheduleFile.id }), nav: 'Program' },
    { data: pricingPage({ images }), nav: 'Cennik' },
    { data: galleryPage({ images }) },
    { data: infoPage({ images, posts: usefulPosts.docs.map((post) => post.id) }), nav: 'Info' },
    { data: contactPage({ form: form.id }) },
  ]

  const navItems: NonNullable<Header['navItems']> = []
  for (const { data, nav } of pages) {
    const page = await payload.create({ ...common, collection: 'pages', data })
    if (nav) {
      navItems.push({ link: { type: 'reference', reference: { relationTo: 'pages', value: page.id }, label: nav } })
    }
  }

  // Home: a countdown near the top and a call-to-action band before the FAQ. Snapshot blocks stay.
  const { docs: homeDocs } = await payload.find({
    ...common,
    collection: 'pages',
    where: { slug: { equals: 'home' } },
    limit: 1,
  })
  const home = homeDocs[0]
  if (home) {
    const layout: Block[] = [...(home.layout ?? [])]
    const countdown: Block = {
      blockType: 'countdown',
      blockName: 'Odliczanie',
      layout: 'side',
      size: 'default',
      title: 'REJESTRACJA NA FUZZLER 2027 RUSZA ZA',
      endDate: REGISTRATION_OPENS,
      limitText: 'LIMIT MIEJSC: 120',
      showNotifyButton: true,
      notifyButton: customLink('Program', '/program'),
    }
    const cta: Block = {
      blockType: 'cta',
      blockName: 'Cennik i dojazd',
      richText: richText(
        heading('h3', 'Ile to kosztuje i jak dojechać?'),
        paragraph('Pakiety z noclegiem i wyżywieniem, mapa dojazdu i lista rzeczy do spakowania.'),
      ),
      links: [
        { link: customLink('Cennik', '/cennik') },
        { link: customLink('Informacje i dojazd', '/informacje', 'outline') },
      ],
    }
    // The marquee block isn't rendered, so "near the top" means right after it.
    const marquee = layout.findIndex((block) => block.blockType === 'marquee')
    layout.splice(marquee + 1, 0, countdown)
    const faq = layout.findIndex((block) => block.blockType === 'faq')
    layout.splice(faq === -1 ? layout.length : faq, 0, cta)

    await payload.update({
      ...common,
      collection: 'pages',
      id: home.id,
      data: { layout, _status: 'published' },
    })
  }

  // Header: append the new pages to the snapshot's menu (it holds at most 6 items).
  const header = await payload.findGlobal({ ...common, slug: 'header' })
  const existing = header.navItems ?? []
  const room = Math.max(0, 6 - existing.length)
  if (room < navItems.length) {
    payload.logger.warn(`Header menu is full, adding only ${room} of ${navItems.length} showcase links.`)
  }
  if (room > 0) {
    await payload.updateGlobal({
      ...common,
      slug: 'header',
      data: { navItems: [...existing, ...navItems.slice(0, room)] },
    })
  }

  payload.logger.info(`— Seeded ${pages.length} showcase pages.`)
}
