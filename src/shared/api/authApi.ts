import i18n from '../i18n/i18n'

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000'

export interface CurrentUser {
  id: string
  email: string
  fullName: string
  isAdmin: boolean
}

export interface SignUpRequest {
  email: string
  password: string
  fullName: string
}

export interface SignInRequest {
  email: string
  password: string
}

export class AuthApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function parseErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as { message?: string; detail?: string }
    return body.message ?? body.detail ?? fallback
  } catch {
    return fallback
  }
}

export async function signUp(request: SignUpRequest): Promise<CurrentUser> {
  const response = await fetch(`${API_BASE_URL}/api/auth/signup`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })

  if (!response.ok) {
    throw new AuthApiError(await parseErrorMessage(response, i18n.t('auth.errors.signUpFailed')), response.status)
  }

  return response.json() as Promise<CurrentUser>
}

export async function signIn(request: SignInRequest): Promise<CurrentUser> {
  const response = await fetch(`${API_BASE_URL}/api/auth/signin`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })

  if (!response.ok) {
    throw new AuthApiError(await parseErrorMessage(response, i18n.t('auth.errors.invalidCredentials')), response.status)
  }

  return response.json() as Promise<CurrentUser>
}

export async function signOut(): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/auth/signout`, {
    method: 'POST',
    credentials: 'include',
  })

  if (!response.ok) {
    throw new AuthApiError(i18n.t('auth.errors.signOutFailed'), response.status)
  }
}

// Returns null when there's no active session (401), rather than throwing —
// "not signed in" is an expected state, not an error.
export async function getMe(): Promise<CurrentUser | null> {
  const response = await fetch(`${API_BASE_URL}/api/auth/me`, { credentials: 'include' })

  if (response.status === 401) {
    return null
  }

  if (!response.ok) {
    throw new AuthApiError(i18n.t('auth.errors.loadUserFailed'), response.status)
  }

  return response.json() as Promise<CurrentUser>
}
