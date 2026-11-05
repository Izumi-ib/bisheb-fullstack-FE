import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ProjectPicker } from './ProjectPicker'
import { useCreateTask } from './useCreateTask'

export function TodayQuickAdd() {
  const { t } = useTranslation()
  const [title, setTitle] = useState('')
  const [projectId, setProjectId] = useState('')
  const createTask = useCreateTask()

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    createTask.mutate(
      { title: trimmed, dueDate: today.toISOString(), projectId: projectId || undefined },
      { onSuccess: () => { setTitle(''); setProjectId('') } },
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="fixed left-[220px] right-0 bottom-0 flex justify-center px-6 pb-4 pt-8 bg-gradient-to-t from-bg-app from-60% to-transparent pointer-events-none max-[720px]:left-0"
    >
      <div className="w-full max-w-[640px] flex gap-2 pointer-events-auto">
        <label htmlFor="today-quick-add" className="sr-only">
          {t('todayQuickAdd.label')}
        </label>
        <input
          id="today-quick-add"
          type="text"
          placeholder={t('todayQuickAdd.placeholder')}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          disabled={createTask.isPending}
          className="flex-1 min-w-0 h-touch-target px-3.5 border border-border-control rounded-md text-body bg-bg-surface shadow-sm disabled:opacity-60"
        />
        <ProjectPicker
          id="today-quick-add-project"
          value={projectId}
          onChange={setProjectId}
          disabled={createTask.isPending}
          className="h-touch-target px-2.5 border border-border-control rounded-md text-small bg-bg-surface shadow-sm disabled:opacity-60 w-[140px]"
        />
        <button
          type="submit"
          aria-label={t('unscheduled.addButton')}
          disabled={createTask.isPending}
          className="h-touch-target w-touch-target rounded-md bg-inverse-bg text-inverse-text flex items-center justify-center disabled:opacity-60"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>
    </form>
  )
}
