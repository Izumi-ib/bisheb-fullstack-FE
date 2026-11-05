import { useQuery } from '@tanstack/react-query'
import { getProjects } from '../api/projectsApi'

export const PROJECTS_QUERY_KEY = ['projects']

export function useProjectsQuery() {
  return useQuery({
    queryKey: PROJECTS_QUERY_KEY,
    queryFn: getProjects,
  })
}
