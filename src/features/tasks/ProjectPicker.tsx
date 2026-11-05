import { useTranslation } from 'react-i18next'
import { useProjectsQuery } from '../../shared/hooks/useProjectsQuery'

export interface ProjectPickerProps {
  id: string
  value: string
  onChange: (projectId: string) => void
  disabled?: boolean
  className?: string
}

export function ProjectPicker({ id, value, onChange, disabled, className }: ProjectPickerProps) {
  const { t } = useTranslation()
  const projectsQuery = useProjectsQuery()
  const projects = projectsQuery.data ?? []

  return (
    <>
      <label htmlFor={id} className="sr-only">
        {t('projectPicker.label')}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        className={className}
      >
        <option value="">{t('projectPicker.noProject')}</option>
        {projects.map((project) => (
          <option key={project.id} value={project.id}>
            {project.name}
          </option>
        ))}
      </select>
    </>
  )
}
