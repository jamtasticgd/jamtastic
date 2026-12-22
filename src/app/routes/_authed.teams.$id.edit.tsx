import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_authed/teams/$id/edit')({
  beforeLoad: ({ params }) => {
    throw redirect({ to: '/teams/$id', params, replace: true })
  },
})
