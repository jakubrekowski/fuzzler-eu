import PageTemplate, { generateMetadata } from './[slug]/page'

export default PageTemplate

export { generateMetadata }

// Route segment config can't be re-exported; keep in sync with ./[slug]/page.tsx.
export const revalidate = 600
