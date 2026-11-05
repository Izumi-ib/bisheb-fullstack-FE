import { createFileRoute } from '@tanstack/react-router'
import { ScheduleTimeline } from '../features/calendar/ScheduleTimeline'
import { TodayHeader } from '../features/calendar/TodayHeader'
import { DueTodaySection } from '../features/tasks/DueTodaySection'
import { OverdueSection } from '../features/tasks/OverdueSection'
import { TodayQuickAdd } from '../features/tasks/TodayQuickAdd'
import { useEventsQuery } from '../shared/hooks/useEventsQuery'
import { useTasksQuery } from '../shared/hooks/useTasksQuery'
import { localIsoDate } from '../shared/utils/dates'

export const Route = createFileRoute('/today')({
  component: TodayPage,
})

function TodayPage() {
  const tasksQuery = useTasksQuery()
  const eventsQuery = useEventsQuery()
  const todayIso = localIsoDate(new Date())
  const tasks = tasksQuery.data ?? []
  const itemCount =
    tasks.filter((t) => !t.isDone && t.dueDate && localIsoDate(new Date(t.dueDate)) <= todayIso && !t.scheduledStart).length +
    tasks.filter((t) => t.scheduledStart && localIsoDate(new Date(t.scheduledStart)) === todayIso).length +
    (eventsQuery.data ?? []).filter((e) => localIsoDate(new Date(e.start)) === todayIso).length

  return (
    <div className="flex flex-col gap-7 pb-28">
      <TodayHeader date={new Date()} itemCount={itemCount} />
      <OverdueSection />
      <ScheduleTimeline />
      <DueTodaySection />
      <TodayQuickAdd />
    </div>
  )
}
