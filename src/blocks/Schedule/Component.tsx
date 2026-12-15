'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import type { ScheduleBlock as ScheduleBlockProps } from '@/payload-types'
import { SectionHeader } from '@/components/SectionHeader'
import { HighlightedText } from '@/components/HighlightedText'
import type { Media } from '@/payload-types'
import { cn } from '@/utilities/ui'
import { X, Calendar, Clock, MapPin, User, ChevronDown, ChevronUp } from 'lucide-react'
import {
  COLLAPSED_VISIBLE_HOURS,
  eventDurationMinutes,
  formatScheduleHour,
  getCategoryPastelStyles,
  getDayTimeRange,
  timeToOffset,
} from './utils'
import { useScheduleLayout } from './useScheduleLayout'
import { getPublicApiUrl } from '@/utilities/publicApi'
import { useDictionary } from '@/i18n/client'

function getScheduleFileUrl(scheduleFile: number | Media | null | undefined): string | null {
  if (!scheduleFile || typeof scheduleFile === 'number') return null
  return scheduleFile.url ?? null
}

interface Day {
  id: string
  date: string
  label: string
  roomOrder?: string[]
}
interface Room {
  id: string
  name: string
}
interface Category {
  id: string
  name: string
  color: string
}
interface Presenter {
  id: string
  name: string
  bio?: string
}
interface Event {
  id: string
  dayId: string
  roomId: string
  categoryId: string
  presenterIds?: string[]
  startTime: string
  endTime: string
  title: string
  description?: string
  location_detail?: string
}
interface ScheduleData {
  days: Day[]
  rooms: Room[]
  categories: Category[]
  presenters: Presenter[]
  events: Event[]
}

interface ScheduleEventCardProps {
  event: Event
  rangeStartOffset: number
  hourHeightPx: number
  category?: Category
  presenterNames: string
  onSelect: (event: Event) => void
}

function ScheduleEventCard({
  event,
  rangeStartOffset,
  hourHeightPx,
  category,
  presenterNames,
  onSelect,
}: ScheduleEventCardProps) {
  const startOffset = timeToOffset(event.startTime)
  const duration = eventDurationMinutes(event.startTime, event.endTime)
  const topPx = ((startOffset - rangeStartOffset) / 60) * hourHeightPx + 4
  const heightPx = (duration / 60) * hourHeightPx - 8

  const hex = category?.color || '#333'
  const { pastelColor, textColor, subtextColor, badgeBg } = getCategoryPastelStyles(hex)

  const isShort = duration <= 30
  const isMedium = duration <= 60

  return (
    <div
      onClick={() => onSelect(event)}
      className={cn(
        'fz-event absolute left-0.5 right-0.5 sm:left-1 sm:right-1 rounded-xl sm:rounded-2xl border pointer-events-auto',
        'touch-manipulation cursor-pointer flex flex-col',
        isShort ? 'p-2 px-2.5 sm:p-2.5 sm:px-3' : 'p-3 sm:p-4',
      )}
      style={{
        '--cat': hex,
        top: `${topPx}px`,
        height: `${Math.max(heightPx, isShort ? 64 : 28)}px`,
        background: `linear-gradient(135deg, ${pastelColor} 0%, ${hex} 100%)`,
        borderColor: `${hex}40`,
        boxShadow: `0 10px 30px -10px ${hex}40, inset 0 0 0 1px rgba(255,255,255,0.1)`,
      } as React.CSSProperties}
    >
      <div
        className={cn(
          'flex justify-between items-start gap-2 shrink-0',
          isShort ? 'mb-1' : 'mb-2',
        )}
      >
        <span
          className={cn(
            'font-black uppercase rounded leading-tight',
            isShort ? 'text-[9px] px-1.5 py-0.5' : 'text-[11px] px-2 py-1',
            badgeBg,
            textColor,
          )}
        >
          <HighlightedText>{category?.name}</HighlightedText>
        </span>
        <span
          className={cn(
            'font-mono font-bold shrink-0',
            isShort ? 'text-[9px] opacity-90' : 'text-[11px] opacity-70',
            subtextColor,
          )}
        >
          {event.startTime} {!isShort && `– ${event.endTime}`}
        </span>
      </div>

      <h5
        className={cn(
          'font-bold uppercase tracking-tight font-rajdhani leading-tight',
          isShort ? 'text-[14px] line-clamp-2 mb-1' : 'text-[15px] line-clamp-2 mb-1',
          textColor,
        )}
      >
        <HighlightedText>{event.title}</HighlightedText>
      </h5>

      <div className={cn('flex flex-col gap-0.5 shrink-0 min-h-0', !isShort && 'mt-auto')}>
        {!isShort && presenterNames && (
          <p className={cn('truncate font-bold uppercase tracking-wide text-[12px]', subtextColor)}>
            {presenterNames}
          </p>
        )}
        {isShort && presenterNames && (
          <p className={cn('truncate font-bold uppercase tracking-wide text-[11px]', subtextColor)}>
            {presenterNames}
          </p>
        )}
        {!isShort && event.location_detail && !isMedium && (
          <p
            className={cn(
              'text-[10px] font-mono uppercase tracking-[0.12em] font-bold truncate',
              subtextColor,
            )}
          >
            <HighlightedText>{event.location_detail}</HighlightedText>
          </p>
        )}
      </div>
    </div>
  )
}

export const ScheduleBlockComponent: React.FC<ScheduleBlockProps> = (props) => {
  const { tagline, title, description, anchor, scheduleFile, dataSource, apiProtocol, apiDomain } = props
  const { isMobile, hourHeightPx, timeColWidth, roomsMinWidth } = useScheduleLayout()
  const t = useDictionary().schedule
  const [data, setData] = useState<ScheduleData | null>(null)
  const [activeDayId, setActiveDayId] = useState<string | null>(null)
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [expanded, setExpanded] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const headerScrollRef = useRef<HTMLDivElement | null>(null)
  const bodyScrollRef = useRef<HTMLDivElement | null>(null)
  const syncingRef = useRef(false)

  useEffect(() => {
    let source: string
    try {
      if (dataSource === 'api') {
        source = getPublicApiUrl(apiProtocol, apiDomain, '/api/public/v1/program')
      } else {
        const fileUrl = getScheduleFileUrl(scheduleFile)
        if (!fileUrl) throw new Error(t.noFile)
        source = fileUrl
      }
    } catch (err) {
      setData(null)
      setError(err instanceof Error ? err.message : t.sourceError)
      setLoading(false)
      return
    }

    const controller = new AbortController()
    setLoading(true)
    setError(null)
    fetch(source, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(t.fetchErrorStatus(res.status))
        return res.json()
      })
      .then((json) => {
        if (!Array.isArray(json.days) || !Array.isArray(json.events)) {
          throw new Error(t.invalidFormat)
        }
        setData(json)
        if (json.days?.length > 0) {
          setActiveDayId(json.days[0].id)
        }
        setLoading(false)
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        console.error(err)
        setError(err instanceof Error ? err.message : t.fetchError)
        setLoading(false)
      })
    return () => controller.abort()
  }, [scheduleFile, dataSource, apiProtocol, apiDomain, t])

  const scrollerClass = useMemo(
    () =>
      cn(
        'overflow-x-auto overflow-y-hidden',
        '[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden',
      ),
    [],
  )

  const activeDay = useMemo(
    () => data?.days.find((day) => day.id === activeDayId),
    [activeDayId, data],
  )
  const rooms = useMemo(() => {
    const sourceRooms = data?.rooms ?? []
    const roomOrder = activeDay?.roomOrder ?? []
    if (roomOrder.length === 0) return sourceRooms

    const positions = new Map(roomOrder.map((roomId, index) => [roomId, index]))
    return [...sourceRooms].sort(
      (a, b) => (positions.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (positions.get(b.id) ?? Number.MAX_SAFE_INTEGER),
    )
  }, [activeDay?.roomOrder, data?.rooms])

  const syncScroll = (from: 'header' | 'body') => {
    const src = from === 'header' ? headerScrollRef.current : bodyScrollRef.current
    const dst = from === 'header' ? bodyScrollRef.current : headerScrollRef.current
    if (!src || !dst) return
    if (syncingRef.current) return
    syncingRef.current = true
    dst.scrollLeft = src.scrollLeft
    requestAnimationFrame(() => {
      syncingRef.current = false
    })
  }

  const handleDayChange = (dayId: string) => {
    setActiveDayId(dayId)
  }

  if (loading) return <div className="container py-12 md:py-24 text-center text-cream-dim/80">{t.loading}</div>
  if (error) return <div className="container py-12 md:py-24 text-center text-red-500 px-4">{error}</div>
  if (!data || !activeDayId) return null

  const dayEvents = data.events.filter((e) => e.dayId === activeDayId)
  const timeRange = getDayTimeRange(dayEvents, hourHeightPx)
  const gridColumns = `${timeColWidth}px 1fr`
  const collapsedMaxHeight = COLLAPSED_VISIBLE_HOURS * hourHeightPx
  const showExpand = timeRange.totalHeightPx > collapsedMaxHeight
  const roomsGridStyle = {
    gridTemplateColumns: `repeat(${rooms.length}, minmax(200px, 1fr))`,
    minWidth: roomsMinWidth,
  } as const

  const getPresenterNames = (ids?: string[]) => {
    if (!ids) return ''
    return ids
      .map((id) => data.presenters.find((p) => p.id === id)?.name)
      .filter(Boolean)
      .join(', ')
  }

  const getCategory = (id: string) => data.categories.find((c) => c.id === id)
  const getRoomName = (id: string) => data.rooms.find((r) => r.id === id)?.name

  return (
    <div className="container py-12 md:py-24" id={anchor || undefined}>
      <div className="mb-8 md:mb-12">
        <SectionHeader tagline={tagline} title={title} description={description} />
      </div>

      {/*
        overflow-hidden on this card breaks position:sticky (header would only stick inside the clipped box).
        Rounded corners: top on sticky strip, bottom on the body/footer block.
      */}
      <div
        key={activeDayId}
        className={cn(
          'fz-schedule relative bg-graphite-dark/50 border border-veil/10 shadow-2xl',
          'max-md:-mx-[1.75rem] max-md:w-[calc(100%+3.5rem)] max-md:rounded-none max-md:border-x-0',
          'md:rounded-2xl',
        )}
      >
        {/* Sticky: day picker + room headers — flush under fixed site header (--header-h) */}
        <div
          className={cn(
            'sticky z-[35] bg-graphite-dark border-b border-veil/10',
            'top-[var(--header-h)]',
            'rounded-t-none md:rounded-t-[32px]',
          )}
        >
          <div className="px-3 pt-3 pb-2 md:px-6 md:pt-3 md:pb-2">
            {/* Mobile: horizontal day chips */}
            <div className="md:hidden">
              <div
                className={cn(
                  'flex gap-2 overflow-x-auto pb-1 snap-x snap-mandatory',
                  '[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden',
                )}
              >
                {data.days.map((day) => (
                  <button
                    key={day.id}
                    type="button"
                    aria-pressed={activeDayId === day.id}
                    onClick={() => handleDayChange(day.id)}
                    className={cn(
                      'fz-day snap-start shrink-0 flex flex-col items-center px-4 py-2.5 rounded-[18px] min-w-[5.5rem]',
                      'text-[11px] font-bold uppercase tracking-wider transition-colors duration-150',
                      activeDayId === day.id
                        ? 'bg-orange text-on-accent shadow-[0_6px_20px_-6px_var(--accent-glow)]'
                        : 'bg-veil/[0.06] border border-veil/10 text-cream-dim/80',
                    )}
                  >
                    <span className={cn('font-mono text-[10px]', activeDayId === day.id ? 'opacity-80' : 'opacity-50')}>
                      {day.date}
                    </span>
                    <span className="mt-0.5 leading-tight">
                      <HighlightedText>{day.label}</HighlightedText>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Desktop: pill tabs */}
            <div className="hidden md:flex justify-center">
              <div className="flex flex-wrap justify-center gap-2 p-1.5 bg-veil/[0.03] border border-veil/10 rounded-full">
                {data.days.map((day) => (
                  <button
                    key={day.id}
                    type="button"
                    aria-pressed={activeDayId === day.id}
                    onClick={() => handleDayChange(day.id)}
                    className={cn(
                      'fz-day px-6 py-2 rounded-full text-[13px] font-bold uppercase tracking-widest transition-colors duration-150',
                      activeDayId === day.id
                        ? 'bg-orange text-on-accent shadow-[0_8px_24px_-8px_var(--accent-glow)]'
                        : 'text-cream-dim/80 hover:text-cream hover:bg-veil/5',
                    )}
                  >
                    <span className="opacity-60 mr-2">{day.date}</span>
                    <HighlightedText>{day.label}</HighlightedText>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-veil/10 bg-veil/[0.02] relative">
            <div className="grid" style={{ gridTemplateColumns: gridColumns }}>
              <div className="py-3 px-1 md:p-4 text-[9px] md:text-[10px] font-mono text-cream-dim/60 uppercase tracking-widest flex items-center justify-center border-r border-veil/10">
                Godz.
              </div>
              <div
                ref={headerScrollRef}
                onScroll={() => syncScroll('header')}
                className={cn(scrollerClass, 'relative')}
              >
                <div className="grid" style={roomsGridStyle}>
                  {rooms.map((room) => (
                    <div
                      key={room.id}
                      className="py-3 px-2 md:p-4 text-[10px] md:text-[11px] font-bold uppercase tracking-[0.15em] md:tracking-[0.2em] text-cream-dim/80 text-center leading-tight"
                    >
                      <HighlightedText>{room.name}</HighlightedText>
                    </div>
                  ))}
                </div>
                {isMobile && (
                  <div
                    className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-graphite-dark to-transparent"
                    aria-hidden
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Body: one horizontal scroller (no visible scrollbar) */}
        <div className="relative rounded-b-none md:rounded-b-[32px]">
          <div
            className={cn(
              'relative',
              !expanded && showExpand && 'overflow-hidden',
            )}
            style={!expanded && showExpand ? { maxHeight: `${collapsedMaxHeight}px` } : undefined}
          >
            <div className="grid" style={{ gridTemplateColumns: `${timeColWidth}px 1fr` }}>
              {/* Time column */}
              <div className="border-r border-veil/10 shrink-0">
                {timeRange.hours.map((hourIdx) => (
                  <div
                    key={hourIdx}
                    className="border-b border-veil/5 flex items-start justify-center pt-3 md:pt-4 text-[11px] md:text-[13px] font-mono text-cream-dim/40"
                    style={{ height: `${hourHeightPx}px` }}
                  >
                    {formatScheduleHour(hourIdx)}
                  </div>
                ))}
              </div>

              {/* Rooms area (scroll X) */}
              <div
                ref={bodyScrollRef}
                onScroll={() => syncScroll('body')}
                className={cn(scrollerClass, 'relative')}
              >
                <div
                  className="relative"
                  style={{ height: `${timeRange.totalHeightPx}px`, ...roomsGridStyle }}
                >
                  {/* Background grid */}
                  <div className="absolute inset-0">
                    {timeRange.hours.map((hourIdx) => (
                      <div
                        key={hourIdx}
                        className="grid border-b border-veil/5"
                        style={{
                          gridTemplateColumns: `repeat(${rooms.length}, minmax(200px, 1fr))`,
                          height: `${hourHeightPx}px`,
                        }}
                      >
                        {rooms.map((room) => (
                          <div key={room.id} className="border-r border-veil/5 last:border-r-0" />
                        ))}
                      </div>
                    ))}
                  </div>

                  {/* Events overlay */}
                  <div
                    className="absolute inset-0 pointer-events-none grid h-full"
                    style={{ gridTemplateColumns: `repeat(${rooms.length}, minmax(200px, 1fr))` }}
                  >
                    {rooms.map((room) => (
                      <div key={room.id} className="relative h-full">
                        {dayEvents
                          .filter((e) => e.roomId === room.id)
                          .map((event) => (
                            <ScheduleEventCard
                              key={event.id}
                              event={event}
                              rangeStartOffset={timeRange.startOffset}
                              hourHeightPx={hourHeightPx}
                              category={getCategory(event.categoryId)}
                              presenterNames={getPresenterNames(event.presenterIds)}
                              onSelect={setSelectedEvent}
                            />
                          ))}
                      </div>
                    ))}
                  </div>
                </div>
                {isMobile && (
                  <div
                    className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-graphite-dark via-graphite-dark/80 to-transparent z-10"
                    aria-hidden
                  />
                )}
              </div>
            </div>

            {!expanded && showExpand && (
              <div
                className="absolute inset-x-0 bottom-0 h-32 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(to top, var(--surface-0) 0%, color-mix(in oklab, var(--surface-0) 90%, transparent) 35%, transparent 100%)',
                }}
              />
            )}
          </div>

          {showExpand && (
            <div className="flex justify-center border-t border-veil/5 bg-graphite-dark/80 py-3 px-3 md:py-4 md:px-0">
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className={cn(
                  'inline-flex items-center justify-center gap-2 w-full max-w-sm md:w-auto md:max-w-none px-6 md:px-8 py-3 rounded-[24px] md:rounded-2xl',
                  'text-[11px] md:text-[12px] font-bold uppercase tracking-widest transition-colors duration-150',
                  'border border-veil/15 bg-veil/[0.05] text-cream-dim',
                  'hover:text-cream hover:bg-veil/10 hover:border-orange/30 active:scale-[0.98]',
                )}
              >
                {expanded ? (
                  <>
                    {t.collapse}
                    <ChevronUp size={16} className="text-orange" />
                  </>
                ) : (
                  <>
                    {t.expand}
                    <ChevronDown size={16} className="text-orange" />
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      <p className="mt-4 md:mt-8 meta text-center px-2">
        <span className="md:hidden">{t.swipeHintMobile}</span>
        <span className="hidden md:inline">{t.swipeHintDesktop}</span>
      </p>

      {selectedEvent && (
        <div
          className={cn(
            'fixed inset-0 z-[100] flex p-0 md:p-8',
            'items-end md:items-center justify-center',
          )}
        >
          <div
            className="absolute inset-0 bg-graphite/90"
            onClick={() => setSelectedEvent(null)}
          />

          <div
            className={cn(
              'fz-sheet relative bg-graphite-dark border border-veil/10 w-full overflow-hidden shadow-2xl',
              'rounded-t-[28px] rounded-b-none max-h-[min(92dvh,720px)] overflow-y-auto',
              'md:rounded-2xl md:max-w-2xl md:max-h-none',
            )}
          >
            <div
              className="h-3 md:h-6 w-full shrink-0"
              style={{ backgroundColor: getCategory(selectedEvent.categoryId)?.color }}
            />

            <button
              type="button"
              onClick={() => setSelectedEvent(null)}
              className="absolute top-4 right-4 md:top-8 md:right-8 p-2 rounded-full bg-veil/5 hover:bg-veil/10 text-cream-dim/80 hover:text-cream transition-all z-10"
              aria-label={t.close}
            >
              <X size={20} />
            </button>

            <div className="p-6 pb-8 md:p-12">
              <div className="flex items-center gap-3 mb-6">
                <span
                  className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border"
                  style={{
                    backgroundColor: `${getCategory(selectedEvent.categoryId)?.color}15`,
                    borderColor: `${getCategory(selectedEvent.categoryId)?.color}30`,
                    color: getCategory(selectedEvent.categoryId)?.color,
                  }}
                >
                  <HighlightedText>{getCategory(selectedEvent.categoryId)?.name}</HighlightedText>
                </span>
                <span className="meta">
                  {selectedEvent.startTime} – {selectedEvent.endTime}
                </span>
              </div>

              <h3 className="text-3xl md:text-5xl font-bold uppercase tracking-tight font-rajdhani mb-6 md:mb-8 text-cream leading-none pr-10">
                <HighlightedText>{selectedEvent.title}</HighlightedText>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                <div className="space-y-6">
                  <div className="flex items-center gap-4 text-cream-dim">
                    <div className="w-10 h-10 rounded-xl bg-veil/5 flex items-center justify-center text-orange shrink-0">
                      <Calendar size={18} />
                    </div>
                    <div>
                      <p className="meta mb-0.5">
                        {t.day}
                      </p>
                      <p className="font-bold">
                        {activeDay?.date} · <HighlightedText>{activeDay?.label}</HighlightedText>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-cream-dim">
                    <div className="w-10 h-10 rounded-xl bg-veil/5 flex items-center justify-center text-orange shrink-0">
                      <Clock size={18} />
                    </div>
                    <div>
                      <p className="meta mb-0.5">
                        {t.time}
                      </p>
                      <p className="font-bold">
                        {selectedEvent.startTime} – {selectedEvent.endTime}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center gap-4 text-cream-dim">
                    <div className="w-10 h-10 rounded-xl bg-veil/5 flex items-center justify-center text-orange shrink-0">
                      <MapPin size={18} />
                    </div>
                    <div>
                      <p className="meta mb-0.5">
                        {t.place}
                      </p>
                      <p className="font-bold">
                        <HighlightedText>{getRoomName(selectedEvent.roomId)}</HighlightedText>
                        {selectedEvent.location_detail && (
                          <span className="text-cream-dim/60 font-normal ml-1">
                            (
                            <HighlightedText>{selectedEvent.location_detail}</HighlightedText>
                            )
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  {selectedEvent.presenterIds && (
                    <div className="flex items-center gap-4 text-cream-dim">
                      <div className="w-10 h-10 rounded-xl bg-veil/5 flex items-center justify-center text-orange shrink-0">
                        <User size={18} />
                      </div>
                      <div>
                        <p className="meta mb-0.5">
                          {t.presenters}
                        </p>
                        <p className="font-bold">
                          <HighlightedText>
                            {getPresenterNames(selectedEvent.presenterIds)}
                          </HighlightedText>
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {selectedEvent.description && (
                <div className="pt-10 border-t border-veil/5">
                  <p className="text-cream-dim/80 text-lg leading-relaxed">
                    <HighlightedText>{selectedEvent.description}</HighlightedText>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
