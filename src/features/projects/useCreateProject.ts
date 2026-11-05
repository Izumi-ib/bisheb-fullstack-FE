import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createProject } from '../../shared/api/projectsApi'
import { PROJECTS_QUERY_KEY } from '../../shared/hooks/useProjectsQuery'

export function useCreateProject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (name: string) => createProject(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROJECTS_QUERY_KEY })
    },
  })
}
