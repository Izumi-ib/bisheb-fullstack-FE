import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { TaskSummary } from '../../shared/api/tasksApi'
import { setTaskDone } from '../../shared/api/tasksApi'
import { TASKS_QUERY_KEY } from '../../shared/hooks/useTasksQuery'

export function useSetTaskDone() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ taskId, isDone }: { taskId: string; isDone: boolean }) => setTaskDone(taskId, isDone),
    onMutate: async ({ taskId, isDone }) => {
      await queryClient.cancelQueries({ queryKey: TASKS_QUERY_KEY })
      const previous = queryClient.getQueryData<TaskSummary[]>(TASKS_QUERY_KEY)
      queryClient.setQueryData<TaskSummary[]>(TASKS_QUERY_KEY, (tasks) =>
        tasks?.map((task) => (task.id === taskId ? { ...task, isDone } : task)),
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
