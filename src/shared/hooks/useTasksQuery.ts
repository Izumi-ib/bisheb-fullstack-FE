import { useQuery } from '@tanstack/react-query'
import { getTasks } from '../api/tasksApi'

export const TASKS_QUERY_KEY = ['tasks']

export function useTasksQuery() {
  return useQuery({
    queryKey: TASKS_QUERY_KEY,
    queryFn: getTasks,
  })
}
