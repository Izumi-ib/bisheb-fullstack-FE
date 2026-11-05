const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000'

export interface CreateTaskRequest {
  title: string
  dueDate?: string
  priority?: 'Low' | 'Medium' | 'High'
  projectId?: string
  estimatedDurationMinutes?: number
  scheduledStart?: string
}

export interface CreateTaskResponse {
  id: string
}

export interface TaskSummary {
  id: string
  title: string
  isDone: boolean
  dueDate: string | null
  priority: 'Low' | 'Medium' | 'High'
  projectId: string | null
  estimatedDurationMinutes: number | null
  scheduledStart: string | null
}

export async function createTask(request: CreateTaskRequest): Promise<CreateTaskResponse> {
  const response = await fetch(`${API_BASE_URL}/api/tasks`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })

  if (!response.ok) {
    throw new Error(`Failed to create task (${response.status})`)
  }

  return response.json() as Promise<CreateTaskResponse>
}

export async function getTasks(): Promise<TaskSummary[]> {
  const response = await fetch(`${API_BASE_URL}/api/tasks`, { credentials: 'include' })

  if (!response.ok) {
    throw new Error(`Failed to load tasks (${response.status})`)
  }

  return response.json() as Promise<TaskSummary[]>
}

async function patch(path: string, body: unknown, errorMessage: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    throw new Error(`${errorMessage} (${response.status})`)
  }
}

export function setTaskDone(taskId: string, isDone: boolean): Promise<void> {
  return patch(`/api/tasks/${taskId}/done`, { isDone }, 'Failed to update task')
}

export function scheduleTask(taskId: string, scheduledStart: string, estimatedDurationMinutes?: number): Promise<void> {
  return patch(`/api/tasks/${taskId}/schedule`, { scheduledStart, estimatedDurationMinutes }, 'Failed to schedule task')
}

export function setTaskDueDate(taskId: string, dueDate: string): Promise<void> {
  return patch(`/api/tasks/${taskId}/due-date`, { dueDate }, 'Failed to reschedule task')
}
