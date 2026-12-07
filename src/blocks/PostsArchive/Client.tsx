import React from 'react'
import Link from 'next/link'
import { cn } from '@/utilities/ui'
import type { Post } from '@/payload-types'
import { SectionHeader } from '@/components/SectionHeader'
import { POST_GRID_CLASS, PostTeaser } from '@/components/PostTeaser'
import { buttonVariants } from '@/components/ui/button'
import { routes } from '@/i18n/paths'
import { getRequestLocale, getServerDictionary } from '@/i18n/server'

interface PostsArchiveClientProps {
  tagline?: string | null
  title: string
  description?: string | null
  posts: Post[]
  anchor?: string | null
}

export const PostsArchiveClient: React.FC<PostsArchiveClientProps> = (props) => {
  const { tagline, title, description, posts, anchor } = props
  const threeUp = posts.length % 3 === 0
  const locale = getRequestLocale()
  const t = getServerDictionary()

  return (
    <div className="container py-24" id={anchor || undefined}>
      <div className="mb-12 flex flex-col justify-between gap-8 md:flex-row md:items-end">
        <SectionHeader
          tagline={tagline}
          title={title}
          description={description}
          className="mb-0 md:mb-0"
        />
        <Link
          href={routes.posts(locale)}
          className={buttonVariants({ variant: 'outline', className: 'shrink-0 self-start md:self-end' })}
        >
          {t.postsArchive.allNews}
        </Link>
      </div>

      <div
        className={cn(
          POST_GRID_CLASS,
          !threeUp && 'lg:grid-cols-4',
        )}
      >
        {posts.map((post) => (
          <PostTeaser
            key={post.id}
            post={post}
            locale={locale}
            size={`(max-width: 639px) 40vw, (max-width: 1023px) 50vw, ${threeUp ? 420 : 320}px`}
          />
        ))}
      </div>
    </div>
  )
}
