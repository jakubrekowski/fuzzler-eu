'use client'

import React, { useState, useEffect } from 'react'
import type { CountdownBlock as CountdownBlockProps } from '@/payload-types'
import { ActionButton } from '@/components/ActionButton'
import { HighlightedText } from '@/components/HighlightedText'
import { Sticker } from '@/components/ui/sticker'
import { cn } from '@/utilities/ui'
import { useDictionary } from '@/i18n/client'

export const CountdownBlockComponent: React.FC<CountdownBlockProps> = (props) => {
  const {
    title,
    endDate,
    limitText,
    showNotifyButton,
    notifyButton,
    anchor,
    layout = 'side',
    size = 'default',
  } = props

  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  })

  useEffect(() => {
    if (!endDate) return

    const targetDate = new Date(endDate).getTime()

    const updateTimer = () => {
      const now = new Date().getTime()
      const distance = targetDate - now

      if (distance < 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 })
        return
      }

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000),
      })
    }

    updateTimer()
    const interval = setInterval(updateTimer, 1000)

    return () => clearInterval(interval)
  }, [endDate])

  const t = useDictionary().countdown
  const isBig = size === 'big'
  const isCentered = layout === 'center'

  const units = [
    { value: timeLeft.days, label: t.days },
    { value: timeLeft.hours, label: t.hours },
    { value: timeLeft.minutes, label: t.minutes },
    { value: timeLeft.seconds, label: t.seconds },
  ]

  return (
    <div className="container py-16" id={anchor || undefined}>
      <div
        className={cn(
          // No own rules: RenderBlocks already separates sections with a divider.
          'flex',
          isBig ? 'py-8 md:py-12' : 'py-2 md:py-4',
          layout === 'side'
            ? 'flex-col gap-10 lg:flex-row lg:items-end lg:justify-between'
            : 'flex-col gap-10',
          isCentered ? 'items-center text-center' : 'items-start',
        )}
      >
        <div className={cn('flex flex-col gap-6', isCentered ? 'items-center' : 'items-start')}>
          {title && (
            <p className="eyebrow">
              <HighlightedText>{title}</HighlightedText>
            </p>
          )}
          <dl
            className={cn(
              'flex flex-wrap gap-x-8 gap-y-4 md:gap-x-12',
              isCentered ? 'justify-center' : 'justify-start',
            )}
            aria-live="off"
          >
            {units.map((unit) => (
              <div key={unit.label} className="fz-unit flex flex-col-reverse">
                <dt className="meta mt-2">{unit.label}</dt>
                <dd
                  className={cn(
                    'font-rajdhani font-bold leading-none tabular-nums text-orange',
                    isBig ? 'text-6xl sm:text-7xl md:text-8xl' : 'text-5xl sm:text-6xl',
                  )}
                >
                  {String(unit.value).padStart(2, '0')}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {(limitText || (showNotifyButton && notifyButton)) && (
          <div
            className={cn(
              'flex flex-col gap-5',
              layout === 'side' ? 'items-start lg:items-end' : isCentered ? 'items-center' : 'items-start',
            )}
          >
            {limitText && (
              <Sticker color="white" rotate={3}>
                <HighlightedText>{limitText}</HighlightedText>
              </Sticker>
            )}
            {showNotifyButton && notifyButton && <ActionButton link={notifyButton} size="lg" />}
          </div>
        )}
      </div>
    </div>
  )
}
