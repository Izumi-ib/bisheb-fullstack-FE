import { useTranslation } from 'react-i18next'
import { useEventsQuery } from '../../shared/hooks/useEventsQuery'
import { useTasksQuery } from '../../shared/hooks/useTasksQuery'
import { localIsoDate } from '../../shared/utils/dates'

interface TimelineItem {
  id: string
  title: string
  start: Date
  meta: string
  variant: 'event' | 'task'
}

function formatDuration(minutes: number): string {
  if (minutes % 60 === 0) return `${minutes / 60}h`
  if (minutes > 60) return `${(minutes / 60).toFixed(1)}h`
  return `${minutes}m`
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
}

export function ScheduleTimeline() {
  const { t } = useTranslation()
  const tasksQuery = useTasksQuery()
  const eventsQuery = useEventsQuery()
  const todayIso = localIsoDate(new Date())
  const now = new Date()

  const items: TimelineItem[] = []

  for (const task of tasksQuery.data ?? []) {
    if (!task.scheduledStart || localIsoDate(new Date(task.scheduledStart)) !== todayIso) continue
    const duration = task.estimatedDurationMinutes ?? 30
    items.push({
      id: task.id,
      title: task.title,
      start: new Date(task.scheduledStart),
      meta: `${formatTime(new Date(task.scheduledStart))} · ${t('task.taskDuration', { duration: formatDuration(duration) })}`,
      variant: 'task',
    })
  }

  for (const event of eventsQuery.data ?? []) {
    if (localIsoDate(new Date(event.start)) !== todayIso) continue
    items.push({
      id: event.id,
      title: event.title,
      start: new Date(event.start),
      meta: `${formatTime(new Date(event.start))}–${formatTime(new Date(event.end))}`,
      variant: 'event',
    })
  }

  items.sort((a, b) => a.start.getTime() - b.start.getTime())

  if (items.length === 0) {
    return (
      <section className="flex flex-col gap-2.5">
        <h2 className="text-section-label uppercase tracking-section-label font-semibold text-text-muted m-0">
          {t('today.schedule.heading')}
        </h2>
        <p className="text-small text-text-subtle m-0">{t('today.schedule.empty')}</p>
      </section>
    )
  }

  const nowIndex = items.findIndex((item) => item.start.getTime() > now.getTime())
  const insertNowAt = nowIndex === -1 ? items.length : nowIndex

  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="text-section-label uppercase tracking-section-label font-semibold text-text-muted m-0">
        {t('today.schedule.heading')}
      </h2>
      <ol className="list-none m-0 p-0 flex flex-col">
        {items.map((item, index) => (
          <li key={item.id}>
            {index === insertNowAt && <NowMarker time={now} />}
            <div
              className={
                item.variant === 'event'
                  ? 'rounded-md px-3.5 py-2.5 mb-3 bg-block-event-blue-bg text-block-event-blue-text border-l-[3px] border-block-event-blue-text'
                  : 'rounded-md px-3.5 py-2.5 mb-3 bg-block-task-bg text-block-task-text border border-dashed border-block-task-border border-l-[3px]'
              }
            >
              <div className="text-block-title font-semibold">{item.title}</div>
              <div className="font-mono text-mono-meta opacity-90">{item.meta}</div>
            </div>
          </li>
        ))}
        {insertNowAt === items.length && <NowMarker time={now} />}
      </ol>
    </section>
  )
}

function NowMarker({ time }: { time: Date }) {
  const { t } = useTranslation()
  return (
    <div className="flex items-center gap-3 mb-3" aria-label={t('calendar.currentTime', { time: formatTime(time) })}>
      <span className="font-mono text-mono-meta text-accent-default font-semibold">{formatTime(time)}</span>
      <span className="flex-1 h-calendar-now-line bg-accent-default rounded-xs" />
    </div>
  )
}
