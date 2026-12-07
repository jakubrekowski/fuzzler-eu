import { pluralize } from '../format'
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
    news: 'Wieści',
    search: 'Szukaj',
    readMore: 'Czytaj dalej',
    backToNews: 'Wróć do wieści',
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
      'Wpisy z poprzednich edycji. Zostają w sieci, ale nie zaśmiecają bieżących wieści.',
  },
  article: {
    editorial: 'Redakcja',
    inThisPost: 'W tym wpisie',
    allNews: 'Wszystkie wieści',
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
    backToCurrent: 'Wróć do bieżących wieści',
    metaTitleSuffix: 'archiwum wieści',
    metaDescription: (title: string) => `Wpisy z edycji ${title}.`,
    until: (date: string) => `do ${date}`,
    since: (date: string) => `od ${date}`,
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
    goNews: 'Zobacz wieści',
  },
}

export type Dictionary = Shape<typeof pl>
