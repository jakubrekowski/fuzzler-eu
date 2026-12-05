import React from 'react'
import Link from 'next/link'
import { cn } from '@/utilities/ui'
import type { Post } from '@/payload-types'
import { SectionHeader } from '@/components/SectionHeader'
import { PostTeaser } from '@/components/PostTeaser'
import { buttonVariants } from '@/components/ui/button'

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
          href="/posts"
          className={buttonVariants({ variant: 'outline', className: 'shrink-0 self-start md:self-end' })}
        >
          Wszystkie wieści
        </Link>
      </div>

      <div
        className={cn(
          'grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-2',
          threeUp ? 'lg:grid-cols-3' : 'lg:grid-cols-4',
        )}
      >
        {posts.map((post) => (
          <PostTeaser
            key={post.id}
            post={post}
            size={`(max-width: 767px) 100vw, (max-width: 1023px) 50vw, ${threeUp ? 420 : 320}px`}
          />
        ))}
      </div>
    </div>
  )
}
