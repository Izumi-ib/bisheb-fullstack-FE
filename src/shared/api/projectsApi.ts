const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000'

export interface ProjectSummary {
  id: string
  name: string
  color: 'orange' | 'blue' | 'green' | 'gray'
}

export async function getProjects(): Promise<ProjectSummary[]> {
  const response = await fetch(`${API_BASE_URL}/api/projects`, { credentials: 'include' })

  if (!response.ok) {
    throw new Error(`Failed to load projects (${response.status})`)
  }

  return response.json() as Promise<ProjectSummary[]>
}

export async function createProject(name: string): Promise<ProjectSummary> {
  const response = await fetch(`${API_BASE_URL}/api/projects`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  })

  if (!response.ok) {
    throw new Error(`Failed to create project (${response.status})`)
  }

  return response.json() as Promise<ProjectSummary>
}

export async function renameProject(projectId: string, name: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/projects/${projectId}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  })

  if (!response.ok) {
    throw new Error(`Failed to rename project (${response.status})`)
  }
}

export async function deleteProject(projectId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/projects/${projectId}`, {
    method: 'DELETE',
    credentials: 'include',
  })

  if (!response.ok) {
    throw new Error(`Failed to delete project (${response.status})`)
  }
}
