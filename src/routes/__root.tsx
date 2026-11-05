import { createRootRoute, Outlet, useLocation, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { AppShell } from '../app/layout/AppShell'
import { useCurrentUser } from '../features/auth/useCurrentUser'

export const Route = createRootRoute({
  component: RootComponent,
})

const PUBLIC_PATHS = new Set(['/signin', '/signup'])

function RootComponent() {
  const { data: user, isLoading } = useCurrentUser()
  const location = useLocation()
  const navigate = useNavigate()
  const isPublicPath = PUBLIC_PATHS.has(location.pathname)

  useEffect(() => {
    if (isLoading) return
    if (!user && !isPublicPath) {
      navigate({ to: '/signin' })
    } else if (user && isPublicPath) {
      navigate({ to: '/' })
    }
  }, [isLoading, user, isPublicPath, navigate])

  if (isLoading) {
    return <div className="min-h-screen bg-bg-app" />
  }

  if (isPublicPath) {
    return <Outlet />
  }

  if (!user) {
    // Redirecting via the effect above; render nothing in the meantime.
    return <div className="min-h-screen bg-bg-app" />
  }

  return (
    <AppShell>
      <Outlet />
    </AppShell>
  )
}
