import type { ProjectSummary } from '../api/projectsApi'

// Tailwind's scanner needs the full literal class name somewhere in source —
// a template-built string like `bg-project-${color}` won't be detected and
// silently compiles to no CSS. This lookup keeps the literals visible.
export const PROJECT_DOT_CLASSES: Record<ProjectSummary['color'], string> = {
  orange: 'bg-project-orange',
  blue: 'bg-project-blue',
  green: 'bg-project-green',
  gray: 'bg-project-gray',
}
