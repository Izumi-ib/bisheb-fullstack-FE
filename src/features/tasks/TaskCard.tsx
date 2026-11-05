import { useTranslation } from 'react-i18next'
import { cn } from '../../shared/utils/cn'

export interface TaskCardData {
  id: string
  title: string
  priority?: 'high'
  dueLabel?: string
  projectName?: string
  projectColor?: string
}

export interface TaskCardProps {
  task: TaskCardData
}

export function TaskCard({ task }: TaskCardProps) {
  const { t } = useTranslation()
  const checkboxId = `task-${task.id}`
  return (
    <li className="flex items-start gap-2.5 p-3 border border-border-card rounded-md">
      <input
        id={checkboxId}
        type="checkbox"
        className="h-checkbox w-checkbox mt-px accent-accent-default"
      />
      <div className="flex flex-col gap-1.5 min-w-0">
        <label htmlFor={checkboxId} className="text-body-strong font-medium">
          {task.title}
        </label>
        <div className="flex gap-2 flex-wrap text-caption text-text-muted">
          {task.priority === 'high' && (
            <span className="text-priority-high font-semibold">{t('task.priorityHigh')}</span>
          )}
          {task.dueLabel && <span>{task.dueLabel}</span>}
          {task.projectName && (
            <span className="flex items-center gap-1.5">
              <span
                className={cn('h-2 w-2 rounded-xs', task.projectColor)}
                aria-hidden="true"
              />
              {task.projectName}
            </span>
          )}
        </div>
      </div>
    </li>
  )
}
