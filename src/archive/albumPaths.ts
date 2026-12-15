/** Album URLs and paging, shared by the server and the gallery in the browser. */

/** Photos on one album page, and in one batch loaded while scrolling. */
export const ALBUM_PAGE_SIZE = 60
/** URL segment of album pages 2+: `/<album>/strona/2`. */
export const PAGE_SEGMENT = 'strona'

const withPage = (albumUrl: string, page: number) => `${albumUrl}${page > 1 ? `/${PAGE_SEGMENT}/${page}` : ''}`

export const albumPath = (editionPath: string, albumSlug: string, page = 1) =>
  withPage(`${editionPath}/${encodeURIComponent(albumSlug)}`, page)

/** The same album at another page, from the URL of its first page. */
export const albumPageUrl = withPage
