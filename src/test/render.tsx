import { QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { createQueryClient } from '@/app/query-client'

/**
 * Renders `ui` at `path` inside a throwaway router, with a `/` route that
 * shows "HOME" so tests can assert on navigation.
 */
export function renderWithRouter(ui: ReactNode, path = '/page') {
  const root = createRootRoute({ component: Outlet })
  const routes = [
    createRoute({ getParentRoute: () => root, path: '/', component: () => <p>HOME</p> }),
    createRoute({ getParentRoute: () => root, path: '/page', component: () => <>{ui}</> }),
    createRoute({ getParentRoute: () => root, path: '/login', component: () => <p>LOGIN</p> }),
  ]
  const router = createRouter({
    routeTree: root.addChildren(routes),
    history: createMemoryHistory({ initialEntries: [path] }),
  })
  const queryClient = createQueryClient()
  const utils = render(
    <QueryClientProvider client={queryClient}>
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      <RouterProvider router={router as any} />
    </QueryClientProvider>,
  )
  return { ...utils, router, queryClient }
}
