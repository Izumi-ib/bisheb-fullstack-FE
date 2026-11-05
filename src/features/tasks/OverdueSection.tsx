import { useTranslation } from 'react-i18next'
import { localIsoDate } from '../../shared/utils/dates'
import { TaskListRow } from './TaskListRow'
import { useScheduleTask } from '../tasks/useScheduleTask'
import { useSetTaskDone } from './useSetTaskDone'
import { useSetTaskDueDate } from './useSetTaskDueDate'
import { useTasksQuery } from '../../shared/hooks/useTasksQuery'

export function OverdueSection() {
  const { t } = useTranslation()
  const tasksQuery = useTasksQuery()
  const setDone = useSetTaskDone()
  const schedule = useScheduleTask()
  const setDueDate = useSetTaskDueDate()

  const todayIso = localIsoDate(new Date())
  const overdueTasks = (tasksQuery.data ?? []).filter(
    (task) => !task.isDone && !task.scheduledStart && task.dueDate && localIsoDate(new Date(task.dueDate)) < todayIso,
  )

  if (overdueTasks.length === 0) return null

  function rescheduleAllToToday() {
    const todayAtMidnight = new Date()
    todayAtMidnight.setHours(0, 0, 0, 0)
    for (const task of overdueTasks) {
      setDueDate.mutate({ taskId: task.id, dueDate: todayAtMidnight.toISOString() })
    }
  }

  return (
    <section className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-section-label uppercase tracking-section-label font-semibold text-priority-high flex items-center gap-2 m-0">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 7v6l4 2" />
          </svg>
          {t('today.overdue.heading')}
        </h2>
        <button
          type="button"
          onClick={rescheduleAllToToday}
          className="text-caption font-medium text-accent-default hover:text-accent-hover hover:underline bg-transparent border-none cursor-pointer p-0"
        >
          {t('today.overdue.rescheduleAll')}
        </button>
      </div>
      <ul className="list-none m-0 p-0 border border-border-card rounded-md overflow-hidden flex flex-col">
        {overdueTasks.map((task) => (
          <TaskListRow
            key={task.id}
            task={task}
            overdueLabel={t('today.overdue.wasDue', {
              date: new Date(task.dueDate!).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
            })}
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
