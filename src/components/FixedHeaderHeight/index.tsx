'use client'

import React, { useEffect, useRef } from 'react'

type FixedHeaderHeightProps = {
  children: React.ReactNode
  className?: string
}

/** Measures the fixed site header stack and sets `--header-h` on `<html>`. */
export function FixedHeaderHeight({ children, className }: FixedHeaderHeightProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const update = () => {
      document.documentElement.style.setProperty('--header-h', `${el.offsetHeight}px`)
    }

    update()

    // ResizeObserver also fires when the header shrinks on scroll (py-6 → py-3),
    // so no scroll listener (and no forced layout per scroll event) is needed.
    const ro = new ResizeObserver(update)
    ro.observe(el)

    return () => ro.disconnect()
  }, [])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
