import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useProjectsQuery } from '../../shared/hooks/useProjectsQuery'
import { useTasksQuery } from '../../shared/hooks/useTasksQuery'
import { PROJECT_DOT_CLASSES } from '../../shared/utils/projectColors'
import { ProjectPicker } from './ProjectPicker'
import { TaskCard, type TaskCardData } from './TaskCard'
import { useCreateTask } from './useCreateTask'

// Combines a <input type="date"> + <input type="time"> pair into an ISO
// datetime in UTC. Returns undefined unless both are filled in.
function toScheduledStart(date: string, time: string): string | undefined {
  if (!date || !time) return undefined
  const parsed = new Date(`${date}T${time}:00`)
  if (Number.isNaN(parsed.getTime())) return undefined
  return parsed.toISOString()
}

export function UnscheduledPanel() {
  const { t } = useTranslation()
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [projectId, setProjectId] = useState('')
  const tasksQuery = useTasksQuery()
  const projectsQuery = useProjectsQuery()
  const createTaskMutation = useCreateTask()

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return

    createTaskMutation.mutate(
      {
        title: trimmed,
        scheduledStart: toScheduledStart(date, time),
        estimatedDurationMinutes: 30,
        projectId: projectId || undefined,
      },
      {
        onSuccess: () => {
          setTitle('')
          setDate('')
          setTime('')
          setProjectId('')
        },
      },
    )
  }

  const projectsById = new Map((projectsQuery.data ?? []).map((project) => [project.id, project]))

  // "Unscheduled" = tasks with no time block yet — a scheduledStart means
  // the task already shows on the calendar grid instead.
  const tasks: TaskCardData[] = (tasksQuery.data ?? [])
    .filter((task) => !task.scheduledStart)
    .map((task) => {
      const project = task.projectId ? projectsById.get(task.projectId) : undefined
      return {
        id: task.id,
        title: task.title,
        priority: task.priority === 'High' ? 'high' : undefined,
        dueLabel: task.dueDate
          ? t('task.due', { date: new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) })
          : undefined,
        projectName: project?.name,
        projectColor: project ? PROJECT_DOT_CLASSES[project.color] : undefined,
      }
    })

  return (
    <aside
      aria-labelledby="unscheduled-title"
      className="w-side-panel shrink-0 bg-bg-surface border border-border-default rounded-xl p-4.5 flex flex-col gap-3.5"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="unscheduled-title" className="text-h2 font-semibold m-0">
          {t('unscheduled.heading')}
        </h2>
        <span className="font-mono text-caption text-text-muted">{t('unscheduled.count', { count: tasks.length })}</span>
      </div>
      <p className="text-small text-text-muted m-0">
        {t('unscheduled.hint')}
      </p>

      <form className="flex flex-col gap-1.5" onSubmit={handleSubmit}>
        <div className="flex gap-2">
          <label htmlFor="quick-add" className="sr-only">
            {t('unscheduled.addLabel')}
          </label>
          <input
            id="quick-add"
            type="text"
            placeholder={t('unscheduled.addPlaceholder')}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            disabled={createTaskMutation.isPending}
            className="flex-1 min-w-0 h-touch-target px-3 border border-border-control rounded-md text-body bg-bg-input disabled:opacity-60"
          />
          <button
            type="submit"
            aria-label={t('unscheduled.addButton')}
            disabled={createTaskMutation.isPending}
            className="h-touch-target w-touch-target rounded-md bg-inverse-bg text-inverse-text flex items-center justify-center disabled:opacity-60"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </div>
        <div className="flex gap-2">
          <label htmlFor="quick-add-date" className="sr-only">
            {t('unscheduled.scheduleDateLabel')}
          </label>
          <input
            id="quick-add-date"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            disabled={createTaskMutation.isPending}
            className="flex-1 min-w-0 h-touch-target px-2 border border-border-control rounded-md text-small bg-bg-input disabled:opacity-60"
          />
          <label htmlFor="quick-add-time" className="sr-only">
            {t('unscheduled.scheduleTimeLabel')}
          </label>
          <input
            id="quick-add-time"
            type="time"
            value={time}
            onChange={(event) => setTime(event.target.value)}
            disabled={createTaskMutation.isPending}
            className="flex-1 min-w-0 h-touch-target px-2 border border-border-control rounded-md text-small bg-bg-input disabled:opacity-60"
          />
        </div>
        <ProjectPicker
          id="quick-add-project"
          value={projectId}
          onChange={setProjectId}
          disabled={createTaskMutation.isPending}
          className="h-touch-target px-2 border border-border-control rounded-md text-small bg-bg-input disabled:opacity-60"
        />
        {createTaskMutation.isError && (
          <p role="alert" className="text-small text-priority-high m-0">
            {t('unscheduled.addError')}
          </p>
        )}
      </form>

      {tasksQuery.isError && (
        <p role="alert" className="text-small text-priority-high m-0">
          {t('unscheduled.loadError')}
        </p>
      )}

      <ul className="list-none m-0 p-0 flex flex-col gap-2">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}
      </ul>
    </aside>
  )
}
