import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createTask, type CreateTaskResponse } from '../../shared/api/tasksApi'
import { TASKS_QUERY_KEY } from '../../shared/hooks/useTasksQuery'

export interface CreateTaskInput {
  title: string
  dueDate?: string
  scheduledStart?: string
  estimatedDurationMinutes?: number
  projectId?: string
}

export function useCreateTask() {
  const queryClient = useQueryClient()

  return useMutation<CreateTaskResponse, Error, CreateTaskInput>({
    mutationFn: (input) =>
      createTask({
        title: input.title,
        dueDate: input.dueDate,
        scheduledStart: input.scheduledStart,
        estimatedDurationMinutes: input.estimatedDurationMinutes,
        projectId: input.projectId,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TASKS_QUERY_KEY })
    },
  })
}
