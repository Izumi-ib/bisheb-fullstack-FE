import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { TaskSummary } from '../../shared/api/tasksApi'
import { setTaskDueDate } from '../../shared/api/tasksApi'
import { TASKS_QUERY_KEY } from '../../shared/hooks/useTasksQuery'

export function useSetTaskDueDate() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ taskId, dueDate }: { taskId: string; dueDate: string }) => setTaskDueDate(taskId, dueDate),
    onMutate: async ({ taskId, dueDate }) => {
      await queryClient.cancelQueries({ queryKey: TASKS_QUERY_KEY })
      const previous = queryClient.getQueryData<TaskSummary[]>(TASKS_QUERY_KEY)
      queryClient.setQueryData<TaskSummary[]>(TASKS_QUERY_KEY, (tasks) =>
        tasks?.map((task) => (task.id === taskId ? { ...task, dueDate } : task)),
      )
      return { previous }
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(TASKS_QUERY_KEY, context.previous)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: TASKS_QUERY_KEY })
    },
  })
}
