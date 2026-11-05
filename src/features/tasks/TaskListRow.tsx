import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { TaskSummary } from '../../shared/api/tasksApi'
import { useProjectsQuery } from '../../shared/hooks/useProjectsQuery'
import { cn } from '../../shared/utils/cn'
import { PROJECT_DOT_CLASSES } from '../../shared/utils/projectColors'

export interface TaskListRowProps {
  task: TaskSummary
  overdueLabel?: string
  onToggleDone: (isDone: boolean) => void
  onSchedule: (scheduledStart: string, estimatedDurationMinutes?: number) => void
}

function defaultTimeNowPlusOneHour(): string {
  const d = new Date(Date.now() + 60 * 60 * 1000)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export function TaskListRow({ task, overdueLabel, onToggleDone, onSchedule }: TaskListRowProps) {
  const { t } = useTranslation()
  const [pickerOpen, setPickerOpen] = useState(false)
  const [time, setTime] = useState(defaultTimeNowPlusOneHour)
  const checkboxId = `task-row-${task.id}`
  const projectsQuery = useProjectsQuery()
  const project = task.projectId ? projectsQuery.data?.find((p) => p.id === task.projectId) : undefined

  function handleConfirmSchedule() {
    if (!time) return
    const [hours, minutes] = time.split(':').map(Number)
    const scheduledFor = new Date()
    scheduledFor.setHours(hours, minutes, 0, 0)
    onSchedule(scheduledFor.toISOString(), task.estimatedDurationMinutes ?? 30)
    setPickerOpen(false)
  }

  return (
    <li
      className={cn(
        'p-3 border-b border-border-subtle last:border-b-0 flex flex-col gap-2',
        overdueLabel ? 'bg-bg-today-column' : 'bg-bg-surface',
      )}
    >
      <div className="grid grid-cols-[18px_1fr_auto] gap-3 items-start">
        <input
          id={checkboxId}
          type="checkbox"
          checked={task.isDone}
          onChange={(event) => onToggleDone(event.target.checked)}
          className="h-checkbox w-checkbox mt-0.5 accent-accent-default"
        />
        <div className="min-w-0">
          <label
            htmlFor={checkboxId}
            className={cn('text-body-strong font-medium', task.isDone && 'line-through text-text-subtle')}
          >
            {task.title}
          </label>
          {(overdueLabel || task.estimatedDurationMinutes || project) && (
            <div className="flex gap-2.5 items-center text-caption text-text-muted mt-1 flex-wrap">
              {overdueLabel && <span className="text-priority-high font-semibold">{overdueLabel}</span>}
              {task.estimatedDurationMinutes && <span>{t('task.estimated', { minutes: task.estimatedDurationMinutes })}</span>}
              {project && (
                <span className="flex items-center gap-1.5">
                  <span className={cn('h-2 w-2 rounded-xs', PROJECT_DOT_CLASSES[project.color])} aria-hidden="true" />
                  {project.name}
                </span>
              )}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => setPickerOpen((open) => !open)}
          className="text-caption font-medium text-accent-default bg-bg-surface border border-border-control rounded-sm px-2.5 py-1.5 hover:bg-bg-nav-hover focus-visible:outline-2 focus-visible:outline-accent-default focus-visible:outline-offset-2 whitespace-nowrap"
        >
          {t('task.scheduleAction')}
        </button>
      </div>
      {pickerOpen && (
        <div className="flex items-center gap-2 pt-2 border-t border-border-subtle ml-[30px]">
          <label htmlFor={`${checkboxId}-time`} className="sr-only">
            {t('task.timeLabel')}
          </label>
          <input
            id={`${checkboxId}-time`}
            type="time"
            value={time}
            onChange={(event) => setTime(event.target.value)}
            className="h-8 px-2 border border-border-control rounded-sm bg-bg-input text-small"
          />
          <button
            type="button"
            onClick={handleConfirmSchedule}
            className="h-8 px-3 rounded-sm bg-accent-default text-text-on-accent text-small font-semibold hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-accent-default focus-visible:outline-offset-2"
          >
            {t('task.addToSchedule')}
          </button>
          <button
            type="button"
            onClick={() => setPickerOpen(false)}
            className="h-8 px-2.5 rounded-sm text-text-muted text-small hover:bg-bg-nav-hover focus-visible:outline-2 focus-visible:outline-accent-default focus-visible:outline-offset-2"
          >
            {t('task.cancel')}
          </button>
        </div>
      )}
    </li>
  )
}
