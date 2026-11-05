import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useProjectsQuery } from '../../shared/hooks/useProjectsQuery'
import { cn } from '../../shared/utils/cn'
import { PROJECT_DOT_CLASSES } from '../../shared/utils/projectColors'
import { useCreateProject } from './useCreateProject'

export function ProjectsList() {
  const { t } = useTranslation()
  const projectsQuery = useProjectsQuery()
  const createProject = useCreateProject()
  const [name, setName] = useState('')
  const [adding, setAdding] = useState(false)

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return

    createProject.mutate(trimmed, {
      onSuccess: () => {
        setName('')
        setAdding(false)
      },
    })
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between px-2">
        <h2 className="text-section-label uppercase tracking-section-label text-text-muted m-0">
          {t('projects.heading')}
        </h2>
        <button
          type="button"
          onClick={() => setAdding((open) => !open)}
          aria-label={adding ? t('projects.cancelAddProject') : t('projects.addProject')}
          className="text-text-muted hover:text-text-primary focus-visible:outline-2 focus-visible:outline-accent-default focus-visible:outline-offset-2 rounded-xs"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            {adding ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M12 5v14M5 12h14" />}
          </svg>
        </button>
      </div>

      {adding && (
        <form onSubmit={handleSubmit} className="px-2">
          <label htmlFor="new-project-name" className="sr-only">
            {t('projects.nameLabel')}
          </label>
          <input
            id="new-project-name"
            type="text"
            autoFocus
            placeholder={t('projects.namePlaceholder')}
            value={name}
            onChange={(event) => setName(event.target.value)}
            disabled={createProject.isPending}
            className="w-full h-9 px-2.5 border border-border-control rounded-sm text-small bg-bg-input disabled:opacity-60"
          />
        </form>
      )}

      {projectsQuery.data && projectsQuery.data.length === 0 && !adding && (
        <p className="px-2 text-small text-text-subtle m-0">{t('projects.empty')}</p>
      )}

      <ul aria-label={t('projects.heading')} className="flex flex-col gap-0.5">
        {projectsQuery.data?.map((project) => (
          <li key={project.id}>
            <a
              href={`/projects/${project.id}`}
              className="flex items-center gap-2.5 rounded-sm px-2 py-2.5 text-body text-text-primary hover:bg-bg-nav-hover focus-visible:outline-2 focus-visible:outline-accent-default focus-visible:outline-offset-2"
            >
              <span className={cn('h-2.5 w-2.5 rounded-xs', PROJECT_DOT_CLASSES[project.color])} aria-hidden="true" />
              {project.name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
