const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000'

export interface CreateEventRequest {
  title: string
  start: string
  end: string
}

export interface CreateEventResponse {
  id: string
}

export interface EventSummary {
  id: string
  title: string
  start: string
  end: string
}

export async function createEvent(request: CreateEventRequest): Promise<CreateEventResponse> {
  const response = await fetch(`${API_BASE_URL}/api/events`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })

  if (!response.ok) {
    throw new Error(`Failed to create event (${response.status})`)
  }

  return response.json() as Promise<CreateEventResponse>
}

export async function getEvents(): Promise<EventSummary[]> {
  const response = await fetch(`${API_BASE_URL}/api/events`, { credentials: 'include' })

  if (!response.ok) {
    throw new Error(`Failed to load events (${response.status})`)
  }

  return response.json() as Promise<EventSummary[]>
}
