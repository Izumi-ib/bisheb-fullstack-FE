import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useEventsQuery } from '../../shared/hooks/useEventsQuery'
import { useTasksQuery } from '../../shared/hooks/useTasksQuery'
import { CalendarBlock, type CalendarBlockData } from './CalendarBlock'
import { localIsoDate } from '../../shared/utils/dates'
import type { WeekDay } from './weekDates'

// Full 24-hour day, in the viewer's local time. The grid scrolls vertically
// within its own panel (header/due-row stay pinned via position: sticky);
// it defaults to showing the working-hours range on mount. Renders any
// number of day columns — one for the day view, seven for the week view.
const HOURS = Array.from({ length: 24 }, (_, hour) => hour)
const FIRST_HOUR_ROW = 3
const LAST_SLOT_ROW = 3 + HOURS.length * 2 // exclusive end of the half-hour slots
const DEFAULT_SCROLL_HOUR = 7

// Matches theme.css's --size-calendar-header-height / --size-calendar-due-row-height / --size-calendar-slot-height.
const HEADER_HEIGHT_PX = 56
const DUE_ROW_HEIGHT_PX = 32
const SLOT_HEIGHT_PX = 30

export interface CalendarGridProps {
  days: WeekDay[]
}

function columnForDate(dateTime: string, days: WeekDay[]): number | undefined {
  const isoDate = localIsoDate(new Date(dateTime))
  return days.find((d) => d.isoDate === isoDate)?.column
}

function rowRangeForTime(start: string, durationMinutes: number): [number, number] {
  const date = new Date(start)
  const minutesFromStart = date.getHours() * 60 + date.getMinutes()
  const slotIndex = Math.floor(minutesFromStart / 30)
  const rowStart = FIRST_HOUR_ROW + slotIndex
  const slotSpan = Math.max(1, Math.ceil(durationMinutes / 30))
  const rowEnd = Math.min(LAST_SLOT_ROW, rowStart + slotSpan)
  return [rowStart, rowEnd]
}

function rowForInstant(date: Date): number {
  const minutesFromStart = date.getHours() * 60 + date.getMinutes()
  const slotIndex = Math.floor(minutesFromStart / 30)
  return FIRST_HOUR_ROW + slotIndex
}

function formatDuration(minutes: number): string {
  if (minutes % 60 === 0) return `${minutes / 60}h`
  if (minutes > 60) return `${(minutes / 60).toFixed(1)}h`
  return `${minutes}m`
}

export function CalendarGrid({ days }: CalendarGridProps) {
  const { t } = useTranslation()
  const tasksQuery = useTasksQuery()
  const eventsQuery = useEventsQuery()
  const scrollRef = useRef<HTMLDivElement>(null)
  const isDayView = days.length === 1

  useEffect(() => {
    if (!scrollRef.current) return
    scrollRef.current.scrollTop = HEADER_HEIGHT_PX + DUE_ROW_HEIGHT_PX + DEFAULT_SCROLL_HOUR * 2 * SLOT_HEIGHT_PX
  }, [])

  const today = days.find((d) => d.isToday)

  const dueTasksByColumn = new Map<number, string[]>()
  const blocks: CalendarBlockData[] = []

  for (const task of tasksQuery.data ?? []) {
    if (task.scheduledStart) {
      const column = columnForDate(task.scheduledStart, days)
      if (column) {
        const duration = task.estimatedDurationMinutes ?? 30
        const [rowStart, rowEnd] = rowRangeForTime(task.scheduledStart, duration)
        blocks.push({
          id: task.id,
          title: task.title,
          meta: t('task.taskDuration', { duration: formatDuration(duration) }),
          variant: 'task',
          column,
          rowStart,
          rowEnd,
        })
      }
      continue
    }
    if (task.dueDate) {
      const column = columnForDate(task.dueDate, days)
      if (column) {
        const titles = dueTasksByColumn.get(column) ?? []
        titles.push(task.title)
        dueTasksByColumn.set(column, titles)
      }
    }
  }

  for (const event of eventsQuery.data ?? []) {
    const column = columnForDate(event.start, days)
    if (column) {
      const durationMinutes = (new Date(event.end).getTime() - new Date(event.start).getTime()) / 60_000
      const [rowStart, rowEnd] = rowRangeForTime(event.start, durationMinutes)
      const startLabel = new Date(event.start).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
      const endLabel = new Date(event.end).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
      blocks.push({
        id: event.id,
        title: event.title,
        meta: `${startLabel} - ${endLabel}`,
        variant: 'event-blue',
        column,
        rowStart,
        rowEnd,
      })
    }
  }

  const nowRow = today ? rowForInstant(new Date()) : undefined

  return (
    <section
      aria-label={isDayView ? t('calendar.dayCalendarLabel') : t('calendar.weekCalendarLabel')}
      className="flex-[999_1_640px] min-w-0 bg-bg-surface border border-border-default rounded-xl overflow-x-auto"
    >
      <div
        ref={scrollRef}
        className="min-w-calendar-columns grid pb-3 max-h-[600px] overflow-y-auto"
        style={{
          gridTemplateColumns: `var(--size-calendar-time-gutter-width) repeat(${days.length}, minmax(0, 1fr))`,
          gridTemplateRows: `var(--size-calendar-header-height) var(--size-calendar-due-row-height) repeat(${HOURS.length * 2}, var(--size-calendar-slot-height))`,
        }}
      >
        <div
          className="border-b border-border-default bg-bg-surface"
          style={{ gridColumn: 1, gridRow: 1, position: 'sticky', top: 0, zIndex: 2 }}
        />
        {days.map((day) => (
          <div
            key={day.label}
            className="border-b border-border-default border-l border-border-subtle pt-2.5 px-2.5 flex flex-col bg-bg-surface"
            style={{ gridColumn: day.column, gridRow: 1, position: 'sticky', top: 0, zIndex: 2 }}
          >
            <span className={day.isToday ? 'text-caption text-accent-default font-semibold' : 'text-caption text-text-muted'}>
              {day.isToday ? `${day.label} · ${t('calendar.today')}` : day.label}
            </span>
            <span className={day.isToday ? 'text-day-number font-semibold text-accent-default' : 'text-day-number font-semibold'}>
              {day.dayNumber}
            </span>
          </div>
        ))}

        <div
          className="border-b border-border-subtle bg-bg-surface"
          style={{ gridColumn: 1, gridRow: 2, position: 'sticky', top: 'var(--size-calendar-header-height)', zIndex: 2 }}
        />
        {days.map((day) => {
          const dueTitles = dueTasksByColumn.get(day.column)
          return (
            <div
              key={`due-${day.label}`}
              className="border-b border-border-subtle border-l border-border-subtle px-1.5 py-1 flex items-center gap-1 overflow-hidden bg-bg-surface"
              style={{
                gridColumn: day.column,
                gridRow: 2,
                position: 'sticky',
                top: 'var(--size-calendar-header-height)',
                zIndex: 2,
              }}
            >
              {dueTitles?.map((title, index) => (
                <span
                  key={index}
                  title={title}
                  className="text-mono-meta font-mono bg-block-task-bg text-block-task-text border border-dashed border-block-task-border rounded-xs px-1 truncate"
                >
                  {title}
                </span>
              ))}
            </div>
          )
        })}

        {HOURS.map((hour, index) => (
          <div
            key={hour}
            className="font-mono text-mono-meta text-text-subtle pr-2 text-right"
            style={{ gridColumn: 1, gridRow: `${3 + index * 2} / ${5 + index * 2}` }}
          >
            {String(hour).padStart(2, '0')}:00
          </div>
        ))}

        {today && (
          <div
            className="bg-bg-today-column"
            style={{ gridColumn: today.column, gridRow: `3 / ${LAST_SLOT_ROW}` }}
          />
        )}

        {blocks.map((block) => (
          <CalendarBlock key={block.id} block={block} />
        ))}

        {today && nowRow && (
          <div
            aria-label={t('calendar.currentTime', {
              time: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
            })}
            className="h-calendar-now-line bg-accent-default self-start"
            style={{ gridColumn: today.column, gridRow: nowRow }}
          />
        )}
      </div>
    </section>
  )
}
