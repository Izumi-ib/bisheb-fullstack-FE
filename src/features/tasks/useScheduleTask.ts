import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { TaskSummary } from '../../shared/api/tasksApi'
import { scheduleTask } from '../../shared/api/tasksApi'
import { TASKS_QUERY_KEY } from '../../shared/hooks/useTasksQuery'

export interface ScheduleTaskInput {
  taskId: string
  scheduledStart: string
  estimatedDurationMinutes?: number
}

export function useScheduleTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: ScheduleTaskInput) => scheduleTask(input.taskId, input.scheduledStart, input.estimatedDurationMinutes),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: TASKS_QUERY_KEY })
      const previous = queryClient.getQueryData<TaskSummary[]>(TASKS_QUERY_KEY)
      queryClient.setQueryData<TaskSummary[]>(TASKS_QUERY_KEY, (tasks) =>
        tasks?.map((task) =>
          task.id === input.taskId
            ? {
                ...task,
                scheduledStart: input.scheduledStart,
                estimatedDurationMinutes: input.estimatedDurationMinutes ?? task.estimatedDurationMinutes,
              }
            : task,
        ),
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
