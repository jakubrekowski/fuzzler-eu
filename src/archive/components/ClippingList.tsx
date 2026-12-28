'use client'

import React, { useEffect, useId, useRef, useState } from 'react'

/**
 * The grid of clippings and its „show all” button. Every post is in the HTML from the start; the
 * ones over the limit are only `hidden`, so their pictures do not load before they are shown.
 */
export const ClippingList: React.FC<{
  children: React.ReactNode
  limit: number
  labels: { more: string; less: string }
}> = ({ children, limit, labels }) => {
  const items = React.Children.toArray(children)
  const [open, setOpen] = useState(false)
  const id = useId()
  const list = useRef<HTMLUListElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const clicked = useRef(false)
  const collapsible = items.length > limit

  useEffect(() => {
    if (!clicked.current) return
    if (open) {
      // The button has moved below the new posts: go on from the first of them.
      list.current?.children[limit]?.querySelector('a')?.focus({ preventScroll: true })
    } else {
      button.current?.scrollIntoView({ block: 'center' })
    }
  }, [open, limit])

  return (
    <>
      <ul className="ak-news" id={id} ref={list}>
        {items.map((item, i) => (
          <li
            data-extra={i >= limit || undefined}
            hidden={!open && i >= limit}
            key={i}
            style={i >= limit ? ({ '--i': Math.min(i - limit, 8) } as React.CSSProperties) : undefined}
          >
            {item}
          </li>
        ))}
      </ul>
      {collapsible && (
        <div className="ak-more">
          <button
            aria-controls={id}
            aria-expanded={open}
            className={open ? 'ak-btn ak-btn--ghost' : 'ak-btn'}
            onClick={() => {
              clicked.current = true
              setOpen(!open)
            }}
            ref={button}
            type="button"
          >
            {open ? labels.less : labels.more}
          </button>
        </div>
      )}
    </>
  )
}
