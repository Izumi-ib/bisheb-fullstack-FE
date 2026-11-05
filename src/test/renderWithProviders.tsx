import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createMemoryHistory, createRootRoute, createRouter, RouterProvider } from '@tanstack/react-router'
import { render } from '@testing-library/react'
import type { ReactElement } from 'react'

export interface RenderWithProvidersOptions {
  // Which path the test router starts on — matters for components that use
  // <Link>'s automatic active-route detection (e.g. Sidebar nav items).
  initialPath?: string
}

// Renders a component that needs both TanStack Query and TanStack Router
// context (e.g. anything using <Link> or useNavigate), without requiring
// the real app route tree — the router here has exactly one route, whose
// path is `initialPath` and whose component is the element under test.
// Async: the router resolves its initial matches as a microtask even for
// this trivial tree.
export async function renderWithProviders(ui: ReactElement, options: RenderWithProvidersOptions = {}) {
  const { initialPath = '/' } = options
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  const rootRoute = createRootRoute({ component: () => ui })
  const router = createRouter({
    routeTree: rootRoute,
    history: createMemoryHistory({ initialEntries: [initialPath] }),
  })
  await router.load()

  return render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}
