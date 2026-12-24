import { createFileRoute, redirect } from '@tanstack/react-router'

/** A team's address cut down to its jam: shows that jam on the board. */
export const Route = createFileRoute('/jams/$jam/')({
  beforeLoad: ({ params: { jam } }) => {
    throw redirect({ to: '/', search: { jam }, replace: true })
  },
})
