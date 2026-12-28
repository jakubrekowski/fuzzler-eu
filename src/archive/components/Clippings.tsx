import React from 'react'

import type { Post } from '@/payload-types'
import type { Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { PostTeaser } from '@/components/PostTeaser'
import { ClippingList } from './ClippingList'

/** Posts as newspaper clippings, the first one large. With `limit`, the rest waits behind a button. */
export const Clippings: React.FC<{ posts: Post[]; locale: Locale; limit?: number }> = ({
  posts,
  locale,
  limit = posts.length,
}) => {
  const t = getDictionary(locale).editions
  return (
    <ClippingList
      labels={{ more: t.showAllPosts(posts.length), less: t.showFewerPosts }}
      limit={limit}
    >
      {posts.map((post, i) => (
        <PostTeaser
          key={post.id}
          locale={locale}
          post={post}
          showSeason={false}
          size={
            i === 0
              ? '(max-width: 1000px) 92vw, 760px'
              : '(max-width: 639px) 40vw, (max-width: 1000px) 46vw, 360px'
          }
        />
      ))}
    </ClippingList>
  )
}
