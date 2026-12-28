import { formatNumber, pluralize } from '../format'
import { plUi } from './pl.ui'
import type { Shape } from './shape'

/**
 * Polish UI strings (default locale). `en.ts` must have exactly the same shape — it is typed
 * against this file. Strings that come from the CMS (page content, menus, labels in blocks) are
 * localized in Payload instead; this file only holds text hard-coded in components.
 */
export const pl = {
  ...plUi,
  meta: {
    siteDescription:
      'Fuzzler — wydarzenie, społeczność i aktualności ze świata fuzzingu i bezpieczeństwa.',
    postsDescription:
      'Co u nas piszczy. Aktualizacje programu, nowi prowadzący, kulisy organizacji i fotorelacje z poprzednich edycji.',
  },
  language: {
    label: 'Język',
    switchTo: 'Zmień język na polski',
    short: 'PL',
  },
  common: {
    home: 'Strona główna',
    news: 'FuzzNews',
    search: 'Szukaj',
    readMore: 'Czytaj dalej',
    backToNews: 'Wróć do FuzzNews',
    close: 'Zamknij',
    open: 'Otwórz',
    previous: 'Poprzednia',
    next: 'Następna',
    breadcrumbs: 'Okruszki',
    pagination: 'Paginacja',
  },
  posts: {
    count: (n: number) =>
      `${n} ${pluralize('pl', n, { one: 'wpis', few: 'wpisy', many: 'wpisów', other: 'wpisu' })}`,
    readingTime: (minutes: number) => `${minutes} min czytania`,
    readingTimeShort: (minutes: number) => `${minutes} min`,
    pageTitle: (page: number) => `strona ${page}`,
  },
  newsList: {
    updated: 'Aktualizacja:',
    all: 'Wszystko',
    searchPosts: 'Szukaj we wpisach',
    latest: 'Najnowszy wpis',
    allPostsLead: 'Wszystkie',
    allPostsAccent: 'wpisy',
    sort: 'Sortuj:',
    sortNewest: 'Najnowsze',
    sortTitle: 'A–Z',
    emptyTitle: 'Nic nie znaleźliśmy',
    emptyHint: 'Spróbuj innej frazy albo wyczyść filtr kategorii.',
    archiveDescription:
      'Wpisy z poprzednich edycji. Zostają w sieci, ale nie mieszają się z bieżącymi.',
  },
  article: {
    editorial: 'Redakcja',
    inThisPost: 'W tym wpisie',
    allNews: 'Wszystkie wpisy',
    readNextLead: 'Czytaj',
    readNextAccent: 'dalej',
    facts: {
      date: 'Data',
      author: 'Autor',
      time: 'Czas',
      category: 'Kategoria',
    },
  },
  seasons: {
    archive: 'Archiwum',
    empty: 'Ten sezon nie ma jeszcze wpisów.',
    backToCurrent: 'Wróć do bieżących wpisów',
    metaTitleSuffix: 'archiwum FuzzNews',
    metaDescription: (title: string) => `Wpisy z edycji ${title}.`,
    until: (date: string) => `do ${date}`,
    since: (date: string) => `od ${date}`,
  },
  editions: {
    season: (n: number) => `Sezon ${n}`,
    editionOf: (n: number, total: number) => `Edycja ${n} z ${total}`,
    photos: (n: number) =>
      `${formatNumber('pl', n)} ${pluralize('pl', n, { one: 'zdjęcie', few: 'zdjęcia', many: 'zdjęć', other: 'zdjęcia' })}`,
    videos: (n: number) =>
      `${n} ${pluralize('pl', n, { one: 'film', few: 'filmy', many: 'filmów', other: 'filmu' })}`,
    authors: (n: number) =>
      `${n} ${pluralize('pl', n, { one: 'autor', few: 'autorów', many: 'autorów', other: 'autora' })}`,
    people: (n: number) => `${n} ${pluralize('pl', n, { one: 'osoba', few: 'osoby', many: 'osób', other: 'osoby' })}`,
    attendees: 'uczestników',
    photosLabel: 'zdjęć',
    videosLabel: 'filmów',
    report: 'Relacja i program',
    official: 'Zdjęcia oficjalne',
    community: 'Fotki uczestników',
    video: 'Wideo',
    archived: 'Archiwum',
    archivedStamp: 'Zarchiwizowano',
    pilot: 'Pilot',
    prevEdition: 'Poprzednia edycja',
    thatWas: (year: string) => `Tak było w ${year}`,
    backToFolder: 'Wróć do teczki',
    openFolder: (year: string) => `Otwórz teczkę ${year}`,
    allEditions: 'Wszystkie edycje',
    wholeArchive: 'Całe archiwum',
    pastEditions: 'Poprzednie edycje',
    inside: (photos: number, videos: number) =>
      [photos
          ? `${formatNumber('pl', photos)} ${pluralize('pl', photos, { one: 'fotka', few: 'fotki', many: 'fotek', other: 'fotki' })}`
          : '',
        videos ? `+ ${videos} ${pluralize('pl', videos, { one: 'film', few: 'filmy', many: 'filmów', other: 'filmu' })}` : '', 'w środku!']
        .filter(Boolean)
        .join('\n'),
    folderLabel: (title: string, year: string) => `${title}: strona edycji ${year}`,
    board: 'Zdjęcia i wideo',
    filters: 'Rodzaj albumu',
    all: 'Wszystko',
    kindOfficial: 'Oficjalne',
    kindCommunity: 'Uczestnicy',
    kindVideo: 'Wideo',
    albumOfficial: 'Oficjalne',
    albumCommunity: 'Uczestnik',
    emptyBoard: 'Albumy tej edycji jeszcze się nie wywołały. Zajrzyj wkrótce.',
    authorsLabel: 'Autorzy',
    licenseNote: (license: string) => `licencja: ${license}`,
    prevPage: 'Wcześniejsze zdjęcia',
    loadingPhotos: 'Wczytuję kolejne zdjęcia…',
    loadFailed: 'Nie udało się wczytać zdjęć.',
    nextPage: (n: number) =>
      n === 1
        ? 'Następne zdjęcie'
        : `Następne ${n} ${pluralize('pl', n, { one: 'zdjęcie', few: 'zdjęcia', many: 'zdjęć', other: 'zdjęcia' })}`,
    newTab: '(otwiera się w nowej karcie)',
    lbAuthor: 'Autor',
    lbAlbum: 'Album',
    lbDate: 'Data',
    lbFile: 'Plik',
    lbLicense: 'Licencja',
    download: 'Pobierz oryginał',
    prevPhoto: '← Poprzednie',
    nextPhoto: 'Następne →',
    reportPhoto: 'Jesteś na zdjęciu i chcesz je zdjąć?',
    reportLink: 'Napisz do nas',
    photoOf: (n: number, total: number) => `Zdjęcie ${n} z ${total}`,
    editions: 'Edycje',
    posts: 'Wpisy z tej edycji',
    showAllPosts: (n: number) => `Pokaż wszystkie wpisy (${n})`,
    showFewerPosts: 'Zwiń wpisy',
    otherSeasonsPosts: 'Wpisy z innych edycji',
    allSeasonPosts: 'Wszystkie wpisy edycji',
    morePostsLead: 'Więcej z edycji',
  },
  searchPage: {
    titleLead: 'Szu',
    titleAccent: 'kaj',
    noResults: 'Brak wyników',
    tryAnother: 'Spróbuj innej frazy.',
  },
  notFound: {
    sticker: 'Błąd 404',
    titleLead: 'Tu nic',
    titleAccent: 'nie ma',
    description:
      'Ta strona nie istnieje albo zmieniła adres. Wróć na start i znajdź to, czego szukasz.',
    goHome: 'Wróć na start',
    goNews: 'Zobacz FuzzNews',
  },
}

export type Dictionary = Shape<typeof pl>
