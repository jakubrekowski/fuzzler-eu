import { pluralize } from '../format'

/**
 * Polish strings of shared components, blocks, heroes, header and footer.
 * (Route-level strings live in `pl.ts`.) `en.ui.ts` mirrors this shape.
 */
export const plUi = {
  header: {
    menu: 'Menu',
    mainMenu: 'Menu główne',
    openMenu: 'Otwórz menu',
    closeMenu: 'Zamknij menu',
    signUp: 'Zapisz się',
  },
  footer: {
    craftedBy: 'Crafted by',
  },
  search: {
    placeholder: 'Czego szukasz?',
  },
  colorMode: {
    modes: {
      system: 'jak w systemie',
      light: 'jasny',
      dark: 'ciemny',
    },
    toggleLabel: (current: string, next: string) =>
      `Tryb kolorów: ${current}. Przełącz na: ${next}`,
    current: (current: string) => `Tryb kolorów: ${current}`,
    mode: (name: string) => `Tryb: ${name}`,
  },
  pagination: {
    label: 'Paginacja',
    previous: 'Poprzednia',
    previousPage: 'Poprzednia strona',
    next: 'Następna',
    nextPage: 'Następna strona',
    morePages: 'Więcej stron',
  },
  pageRange: {
    noResults: 'Brak wyników',
    range: (span: string, total: number, noun: string) => `${span} z ${total} ${noun}`,
    postsNoun: (n: number) => pluralize('pl', n, { one: 'wpisu', other: 'wpisów' }),
    resultsNoun: (n: number) => pluralize('pl', n, { one: 'wyniku', other: 'wyników' }),
  },
  postTeaser: {
    untitled: 'Bez tytułu',
  },
  card: {
    uncategorized: 'Bez kategorii',
  },
  postHero: {
    untitledCategory: 'Bez kategorii',
    writtenBy: 'Autor',
    published: 'Opublikowano',
  },
  postsArchive: {
    allNews: 'Wszystkie wieści',
  },
  homeHero: {
    eyebrow: 'Furr MeetUp · Edycja 03 · Wrzesień 2026',
    intro:
      'Chill, integracja i futrzaki. Trzy dni offline z ludźmi, których kojarzysz tylko z nicków na Telegramie.',
    meta: {
      dates: '4–6 września',
      venue: 'Hotel Ameliówka',
      place: 'Mąchocice Kapitulne',
    },
    stats: {
      days: 'Dni',
      panels: 'Paneli',
      attendees: 'Uczestników',
    },
    tags: {
      edition: 'Edycja 2026',
      venue: 'Hotel Ameliówka',
      duration: '3 dni / 2 noce',
    },
    signUp: 'Zapisz się',
    seeProgram: 'Zobacz program',
  },
  schedule: {
    loading: 'Ładowanie programu…',
    noFile: 'Nie wybrano pliku harmonogramu (JSON).',
    sourceError: 'Nie udało się ustawić źródła programu.',
    fetchError: 'Nie udało się pobrać programu.',
    fetchErrorStatus: (status: number) => `Nie udało się pobrać programu (HTTP ${status}).`,
    invalidFormat: 'API zwróciło nieprawidłowy format programu.',
    expand: 'Rozwiń program',
    collapse: 'Zwiń program',
    close: 'Zamknij',
    day: 'Dzień',
    time: 'Czas',
    place: 'Miejsce',
    presenters: 'Prowadzący',
    swipeHintMobile: 'Przesuń palcem w poziomie · więcej sal',
    swipeHintDesktop: 'Przesuń tabelę w poziomie, aby zobaczyć wszystkie sale',
  },
  gallery: {
    label: 'Galeria zdjęć',
    previous: 'Poprzednia grafika',
    next: 'Następna grafika',
    show: (n: number) => `Pokaż grafikę ${n}`,
    scrollLeft: 'Przewiń miniatury w lewo',
    scrollRight: 'Przewiń miniatury w prawo',
    scrollUp: 'Przewiń miniatury w górę',
    scrollDown: 'Przewiń miniatury w dół',
  },
  dashboard: {
    mapTitle: 'Mapa dojazdu',
    placesLabel: 'Miejsca na mapie',
    venueFallback: 'Hotel',
    jakdojadeToVenue: 'Dojazd w Jakdojade',
    jakdojadeTimetable: 'Rozkład w Jakdojade',
    timetableFromHere: (venue: string) => `Rozkład: stąd do ${venue}`,
    timetableToHere: (venue: string) => `Rozkład: z ${venue} tutaj`,
    more: 'Więcej',
    navigate: 'Nawiguj',
    kinds: {
      venue: 'Miejsce wydarzenia',
      hotel: 'Nocleg',
      parking: 'Parking',
      bus: 'Przystanek autobusowy',
      tram: 'Przystanek tramwajowy',
      train: 'Stacja kolejowa',
      metro: 'Metro',
      taxi: 'Taxi',
      airport: 'Lotnisko',
      food: 'Jedzenie',
      shop: 'Sklep',
      entrance: 'Wejście',
      info: 'Informacja',
      other: 'Miejsce',
    },
  },
  eventBanner: {
    loading: 'Ładowanie dostępności…',
    capacityLimit: (n: number) => `Limit miejsc: ${n}`,
    remaining: (n: number) => `Zostało: ${n}`,
    apiSetupError: 'Nie udało się ustawić API hoteli.',
    fetchError: 'Nie udało się pobrać liczby miejsc.',
    fetchErrorStatus: (status: number) => `Nie udało się pobrać liczby miejsc (HTTP ${status}).`,
    invalidFormat: 'API zwróciło nieprawidłowy format dostępności hoteli.',
    noHotelsSelected: 'Nie wybrano hoteli do wyświetlenia.',
    hotelNotFound: 'Nie znaleziono co najmniej jednego wybranego hotelu.',
  },
  pricing: {
    included: 'W pakiecie',
    notIncluded: 'Brak',
  },
  countdown: {
    days: 'Dni',
    hours: 'Godz.',
    minutes: 'Min',
    seconds: 'Sek',
  },
  code: {
    copy: 'Kopiuj',
    copied: 'Skopiowano!',
  },
  form: {
    loading: 'Wysyłanie, proszę czekać…',
    required: 'To pole jest wymagane',
    requiredHint: 'wymagane',
    serverError: 'Błąd serwera',
    genericError: 'Coś poszło nie tak.',
  },
}
