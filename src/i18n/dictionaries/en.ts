import { pluralize } from '../format'
import { enUi } from './en.ui'
import type { Dictionary } from './pl'

export const en: Dictionary = {
  ...enUi,
  meta: {
    siteDescription:
      'Fuzzler — an event, a community and news from the world of fuzzing and security.',
    postsDescription:
      "What's new with us: programme updates, new speakers, behind the scenes of the organisation and photo reports from past editions.",
  },
  language: {
    label: 'Language',
    switchTo: 'Switch language to English',
    short: 'EN',
  },
  common: {
    home: 'Home',
    news: 'News',
    search: 'Search',
    readMore: 'Read more',
    backToNews: 'Back to news',
    close: 'Close',
    open: 'Open',
    previous: 'Previous',
    next: 'Next',
    breadcrumbs: 'Breadcrumbs',
    pagination: 'Pagination',
  },
  posts: {
    count: (n: number) => `${n} ${pluralize('en', n, { one: 'post', other: 'posts' })}`,
    readingTime: (minutes: number) => `${minutes} min read`,
    readingTimeShort: (minutes: number) => `${minutes} min`,
    pageTitle: (page: number) => `page ${page}`,
  },
  newsList: {
    updated: 'Updated:',
    all: 'All',
    searchPosts: 'Search posts',
    latest: 'Latest post',
    allPostsLead: 'All',
    allPostsAccent: 'posts',
    sort: 'Sort:',
    sortNewest: 'Newest',
    sortTitle: 'A–Z',
    emptyTitle: "We didn't find anything",
    emptyHint: 'Try another phrase or clear the category filter.',
    archiveDescription:
      "Posts from previous editions. They stay online, but don't clutter the current news.",
  },
  article: {
    editorial: 'Editorial team',
    inThisPost: 'In this post',
    allNews: 'All news',
    readNextLead: 'Read',
    readNextAccent: 'next',
    facts: {
      date: 'Date',
      author: 'Author',
      time: 'Time',
      category: 'Category',
    },
  },
  seasons: {
    archive: 'Archive',
    empty: 'This season has no posts yet.',
    backToCurrent: 'Back to current news',
    metaTitleSuffix: 'news archive',
    metaDescription: (title: string) => `Posts from the ${title} edition.`,
    until: (date: string) => `until ${date}`,
    since: (date: string) => `since ${date}`,
  },
  searchPage: {
    titleLead: 'Sea',
    titleAccent: 'rch',
    noResults: 'No results',
    tryAnother: 'Try another phrase.',
  },
  notFound: {
    sticker: 'Error 404',
    titleLead: 'Nothing',
    titleAccent: 'here',
    description:
      "This page doesn't exist or has moved. Head back to the start and find what you're looking for.",
    goHome: 'Back to start',
    goNews: 'See the news',
  },
}
