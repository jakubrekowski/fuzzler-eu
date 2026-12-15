import React from 'react'

/**
 * The sheet inside a folder, with something scribbled on it. The scribble is always there,
 * below the edge of the folder's front; hovering only pulls the sheet out (`.ak-folder__sheet`).
 */

const Paw = () => (
  <svg viewBox="0 0 100 100">
    <g fill="currentColor" stroke="none">
      <path d="M51 50C37 50 24 66 27 79c3 12 14 6 24 6s20 7 23-5c3-13-9-30-23-30Z" />
      <ellipse cx="20" cy="49" rx="8.5" ry="12" transform="rotate(-28 20 49)" />
      <ellipse cx="39" cy="27" rx="9" ry="13.5" transform="rotate(-8 39 27)" />
      <ellipse cx="63" cy="27" rx="9" ry="13.5" transform="rotate(10 63 27)" />
      <ellipse cx="82" cy="50" rx="8.5" ry="12" transform="rotate(30 82 50)" />
    </g>
  </svg>
)

const Fox = () => (
  <svg viewBox="0 0 100 100">
    <path d="M13 9c5 8 10 16 17 24 13-5 27-5 40 1 6-8 12-17 18-26 4 18 4 36-5 50-8 14-20 25-33 34-14-8-26-19-33-33C9 45 9 27 13 9Z" />
    <path d="M18 60c14-3 25 5 32 18 7-13 18-21 32-19" />
    <path d="M20 22l7 13M81 21l-8 14" />
    <path d="M30 50q6-7 12 0M59 50q6-7 12 0" />
    <path d="M45 78h11l-6 7Z" fill="currentColor" />
  </svg>
)

const Bunny = () => (
  <svg viewBox="0 0 100 100">
    <path d="M37 46C23 24 23 4 32 4c10 0 14 20 14 39" />
    <path d="M55 43c0-20 7-40 17-37 9 3 5 24-7 41" />
    <path d="M50 43c22 0 32 13 31 28-1 17-15 24-31 24s-31-8-31-24c0-15 10-28 31-28Z" />
    <path d="M44 76q3 7 7 0 4 7 7 0M6 68l15 3M7 81l14-3M94 67l-14 4M94 81l-14-3" />
    <g fill="currentColor">
      <circle cx="37" cy="65" r="2.5" />
      <circle cx="64" cy="65" r="2.5" />
    </g>
  </svg>
)

const doodles = {
  smile: ':3',
  paws: (
    <>
      <Paw />
      <Paw />
      rawr x3
    </>
  ),
  fox: (
    <>
      <Fox />
      OwO
    </>
  ),
  bunny: (
    <>
      <Bunny />
      *boop*
    </>
  ),
}

export type FolderDoodle = keyof typeof doodles

/** Doodles of the folders on the table, in order. */
export const tableDoodles: FolderDoodle[] = ['paws', 'fox', 'bunny']

export const FolderSheet: React.FC<{ doodle?: FolderDoodle }> = ({ doodle = 'smile' }) => (
  <span className="ak-folder__sheet ak-paper">
    <span aria-hidden="true" className="ak-folder__note" data-doodle={doodle}>
      {doodles[doodle]}
    </span>
  </span>
)
