'use client'

import type { JoinFieldClientComponent } from 'payload'
import { JoinField, useConfig, useDocumentInfo, useFormFields } from '@payloadcms/ui'
import React, { useEffect, useRef, useState } from 'react'

import './albumPhotos.scss'

type Failure = { file: File; message: string }
type Progress = { done: number; total: number }

const isImage = (file: File) => file.type.startsWith('image/') || /\.(heic|heif)$/i.test(file.name)

/** Camera file names count up, so name order is the order the photos were taken in. */
const byName = (a: File, b: File) => a.name.localeCompare(b.name, undefined, { numeric: true })

/**
 * "Zdjęcia" tab of an album: pick or drop any number of files and they upload straight away, with
 * no form per photo. The album is this one, the author is the album's, everything else is optional.
 * Files go one at a time, which keeps the album in file order and the server's memory flat.
 */
export const AlbumPhotos: JoinFieldClientComponent = (props) => {
  const { id } = useDocumentInfo()
  const {
    config: {
      routes: { api },
    },
  } = useConfig()
  // The author in the form, so one picked but not saved yet counts too.
  const author = useFormFields(([fields]) => fields.author?.value as number | null | undefined)
  const input = useRef<HTMLInputElement>(null)
  const [progress, setProgress] = useState<Progress | null>(null)
  const [failures, setFailures] = useState<Failure[]>([])
  const [uploaded, setUploaded] = useState(0)
  const [over, setOver] = useState(false)
  // A new key makes the table below load the new photos.
  const [version, setVersion] = useState(0)
  const busy = progress !== null

  useEffect(() => {
    if (!busy) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [busy])

  const uploadOne = async (file: File) => {
    const body = new FormData()
    body.append('_payload', JSON.stringify({ album: id, ...(author ? { author } : {}) }))
    body.append('file', file)
    const res = await fetch(`${api}/photos`, { method: 'POST', credentials: 'include', body })
    if (res.ok) return
    const json = (await res.json().catch(() => null)) as {
      errors?: { message?: string; data?: { errors?: { message?: string }[] } }[]
    } | null
    const error = json?.errors?.[0]
    throw new Error(
      error?.data?.errors?.[0]?.message ||
        error?.message ||
        (res.status === 413 ? 'Plik jest za duży.' : `Błąd serwera (${res.status}).`),
    )
  }

  const upload = async (picked: File[]) => {
    if (!id || busy || !picked.length) return
    const files = picked.filter(isImage).sort(byName)
    const failed: Failure[] = picked
      .filter((f) => !isImage(f))
      .map((file) => ({ file, message: 'To nie jest zdjęcie.' }))
    let ok = 0
    setFailures([])
    setUploaded(0)
    for (const [i, file] of files.entries()) {
      setProgress({ done: i, total: files.length })
      try {
        await uploadOne(file)
        ok++
      } catch (error) {
        failed.push({ file, message: error instanceof Error ? error.message : 'Nie udało się wgrać.' })
      }
    }
    setProgress(null)
    setFailures(failed)
    setUploaded(ok)
    if (ok) setVersion((v) => v + 1)
  }

  const retryable = failures.filter((f) => isImage(f.file))

  return (
    <div className="album-photos">
      {id ? (
        <div
          className={`album-photos__drop ${over ? 'album-photos__drop--over' : ''}`}
          onDragLeave={() => setOver(false)}
          onDragOver={(e) => {
            e.preventDefault()
            setOver(true)
          }}
          onDrop={(e) => {
            e.preventDefault()
            setOver(false)
            void upload([...e.dataTransfer.files])
          }}
        >
          <input
            accept="image/*,.heic,.heif"
            aria-label="Zdjęcia do wgrania"
            hidden
            multiple
            onChange={(e) => {
              const files = [...(e.target.files ?? [])]
              e.target.value = ''
              void upload(files)
            }}
            ref={input}
            type="file"
          />
          <button
            className="btn btn--style-primary btn--size-medium album-photos__button"
            disabled={busy}
            onClick={() => input.current?.click()}
            type="button"
          >
            {progress ? `Wgrywam ${progress.done + 1} z ${progress.total}…` : 'Wgraj zdjęcia'}
          </button>
          {progress ? (
            <progress max={progress.total} value={progress.done} />
          ) : (
            <p>
              Zaznacz wiele plików naraz albo przeciągnij je tutaj. Album i autor uzupełnią się same, licencja jest z
              albumu.
            </p>
          )}
        </div>
      ) : (
        <p className="album-photos__hint">Zapisz album, a potem wgrasz tu zdjęcia (wiele naraz).</p>
      )}

      <div aria-live="polite">
        {uploaded > 0 && <p className="album-photos__ok">Wgrane zdjęcia: {uploaded}</p>}
        {failures.length > 0 && (
          <div className="album-photos__failed">
            <p>Nie wgrano: {failures.length}</p>
            <ul>
              {failures.map(({ file, message }, i) => (
                <li key={`${file.name}-${i}`}>
                  {file.name}: {message}
                </li>
              ))}
            </ul>
            {retryable.length > 0 && (
              <button
                className="btn btn--style-secondary btn--size-small"
                onClick={() => void upload(retryable.map((f) => f.file))}
                type="button"
              >
                Spróbuj ponownie
              </button>
            )}
          </div>
        )}
      </div>

      <JoinField key={version} {...props} />
    </div>
  )
}
