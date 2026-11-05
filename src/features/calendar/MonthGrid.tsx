import { useTranslation } from 'react-i18next'
import { useEventsQuery } from '../../shared/hooks/useEventsQuery'
import { useTasksQuery } from '../../shared/hooks/useTasksQuery'
import { cn } from '../../shared/utils/cn'
import { localIsoDate } from '../../shared/utils/dates'
import type { MonthDay } from './monthDates'

const MAX_VISIBLE_ITEMS = 3

interface MonthCellItem {
  id: string
  title: string
  variant: 'event' | 'task'
}

export interface MonthGridProps {
  days: MonthDay[]
}

export function MonthGrid({ days }: MonthGridProps) {
  const { t } = useTranslation()
  const tasksQuery = useTasksQuery()
  const eventsQuery = useEventsQuery()

  const itemsByDate = new Map<string, MonthCellItem[]>()
  function addItem(isoDate: string, item: MonthCellItem) {
    const list = itemsByDate.get(isoDate) ?? []
    list.push(item)
    itemsByDate.set(isoDate, list)
  }

  for (const task of tasksQuery.data ?? []) {
    const dateSource = task.scheduledStart ?? task.dueDate
    if (!dateSource) continue
    addItem(localIsoDate(new Date(dateSource)), { id: task.id, title: task.title, variant: 'task' })
  }
  for (const event of eventsQuery.data ?? []) {
    addItem(localIsoDate(new Date(event.start)), { id: event.id, title: event.title, variant: 'event' })
  }

  return (
    <section
      aria-label={t('calendar.monthCalendarLabel')}
      className="bg-bg-surface border border-border-default rounded-xl overflow-x-auto"
    >
      <div className="min-w-calendar-columns">
        <div className="grid grid-cols-7 border-b border-border-default">
          {days.slice(0, 7).map((day) => (
            <div key={day.label} className="px-2.5 py-2 text-caption text-text-muted text-center">
              {day.label}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {days.map((day, index) => {
            const items = itemsByDate.get(day.isoDate) ?? []
            const visible = items.slice(0, MAX_VISIBLE_ITEMS)
            const overflow = items.length - visible.length
            const isLastColumn = (index + 1) % 7 === 0
            const isLastRow = index >= days.length - 7
            return (
              <div
                key={day.isoDate}
                className={cn(
                  'min-h-[96px] p-1.5 flex flex-col gap-1 border-border-subtle',
                  !isLastColumn && 'border-r',
                  !isLastRow && 'border-b',
                  day.isToday && 'bg-bg-today-column',
                )}
                style={{ gridRow: Math.floor(index / 7) + 1, gridColumn: (index % 7) + 1 }}
              >
                <span
                  className={cn(
                    'text-day-number self-start px-1 rounded-xs',
                    !day.isCurrentMonth && 'text-text-subtle',
                    day.isToday && 'bg-accent-default text-text-on-accent font-semibold',
                  )}
                >
                  {day.dayNumber}
                </span>
                <div className="flex flex-col gap-0.5 min-w-0">
                  {visible.map((item) => (
                    <span
                      key={item.id}
                      title={item.title}
                      className={cn(
                        'text-mono-meta font-mono truncate rounded-xs px-1',
                        item.variant === 'event'
                          ? 'bg-block-event-blue-bg text-block-event-blue-text'
                          : 'bg-block-task-bg text-block-task-text border border-dashed border-block-task-border',
                      )}
                    >
                      {item.title}
                    </span>
                  ))}
                  {overflow > 0 && (
                    <span className="text-mono-meta font-mono text-text-subtle px-1">
                      {t('calendar.moreItems', { count: overflow })}
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
