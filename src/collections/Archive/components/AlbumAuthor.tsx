'use client'

import { useConfig, useDocumentInfo, useField } from '@payloadcms/ui'
import { useEffect, useRef } from 'react'

/**
 * Photo form: a new photo takes the author of its album as soon as the album is known (preset when
 * the form is opened from an album). An author picked by hand is never replaced.
 */
export const AlbumAuthor = () => {
  const { id } = useDocumentInfo()
  const {
    config: {
      routes: { api },
    },
  } = useConfig()
  const { value: album } = useField<number | null>({ path: 'album' })
  const { value: author, setValue: setAuthor } = useField<number | null>({ path: 'author' })
  const filled = useRef<number | null>(null)
  const current = useRef({ author, setAuthor })
  useEffect(() => {
    current.current = { author, setAuthor }
  })

  useEffect(() => {
    if (id || !album) return
    const controller = new AbortController()
    fetch(`${api}/albums/${album}?depth=0&select[author]=true`, {
      credentials: 'include',
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((doc: { author?: number | null } | null) => {
        const { author: now, setAuthor: set } = current.current
        if (!doc || (now && now !== filled.current)) return
        filled.current = doc.author ?? null
        if ((now ?? null) !== filled.current) set(filled.current)
      })
      // The server fills the author on save anyway.
      .catch(() => undefined)
    return () => controller.abort()
  }, [album, api, id])

  return null
}
