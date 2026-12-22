import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { getTokens } from '@/shared/api/tokens'

export const Route = createFileRoute('/_authed')({
  beforeLoad: ({ location }) => {
    if (!getTokens()) throw redirect({ to: '/login', search: { redirect: location.href } })
  },
  component: Outlet,
})
