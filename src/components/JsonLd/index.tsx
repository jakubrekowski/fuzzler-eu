import React from 'react'

import type { JsonLdNode } from '@/utilities/jsonLd/graph'

/**
 * Renders a schema.org graph as `<script type="application/ld+json">`. `<` is escaped so CMS
 * content (including the editor's custom JSON-LD) can never close the script tag.
 */
export const JsonLd: React.FC<{ graph: JsonLdNode[] }> = ({ graph }) => {
  if (!graph.length) return null
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
