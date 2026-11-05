import { useTranslation } from 'react-i18next'
import { localIsoDate } from '../../shared/utils/dates'
import { useTasksQuery } from '../../shared/hooks/useTasksQuery'
import { TaskListRow } from './TaskListRow'
import { useScheduleTask } from './useScheduleTask'
import { useSetTaskDone } from './useSetTaskDone'

export function DueTodaySection() {
  const { t } = useTranslation()
  const tasksQuery = useTasksQuery()
  const setDone = useSetTaskDone()
  const schedule = useScheduleTask()

  const todayIso = localIsoDate(new Date())
  const dueTodayTasks = (tasksQuery.data ?? []).filter(
    (task) => !task.isDone && !task.scheduledStart && task.dueDate && localIsoDate(new Date(task.dueDate)) === todayIso,
  )

  if (dueTodayTasks.length === 0) return null

  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="text-section-label uppercase tracking-section-label font-semibold text-text-muted m-0">
        {t('today.dueToday.heading')}
      </h2>
      <p className="text-small text-text-subtle m-0">
        {t('today.dueToday.hint')}
      </p>
      <ul className="list-none m-0 p-0 border border-border-card rounded-md overflow-hidden flex flex-col">
        {dueTodayTasks.map((task) => (
          <TaskListRow
            key={task.id}
            task={task}
            onToggleDone={(isDone) => setDone.mutate({ taskId: task.id, isDone })}
            onSchedule={(scheduledStart, estimatedDurationMinutes) =>
              schedule.mutate({ taskId: task.id, scheduledStart, estimatedDurationMinutes })
            }
          />
        ))}
      </ul>
    </section>
  )
}
