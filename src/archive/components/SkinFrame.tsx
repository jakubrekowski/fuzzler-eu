import React from 'react'

import type { PageSkin } from '../pageTree'
import { ArchiveDefs } from './ArchiveDefs'

/**
 * Wraps a page's content in its skin. The site header and footer stay outside, in the site
 * theme; the skin only restyles the page body (`[data-page-skin]` in archive/archive.css).
 */
export const SkinFrame: React.FC<{ skin: PageSkin; children: React.ReactNode }> = ({ skin, children }) => (
  <article data-page-skin={skin}>
    {skin === 'archive' && <ArchiveDefs />}
    {children}
  </article>
)
