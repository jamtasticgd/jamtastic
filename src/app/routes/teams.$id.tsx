import { createFileRoute, redirect } from '@tanstack/react-router'
import { teamByIdQuery, teamRef } from '@/entities/team'
import { TeamLoadError } from '@/pages/team'
import { PageSpinner } from '@/shared/ui/spinner'

/** Old team links, from before teams had their jam's address: sends them to the team's page. */
export const Route = createFileRoute('/teams/$id')({
  loader: async ({ context: { queryClient }, params: { id } }) => {
    const team = await queryClient.ensureQueryData(teamByIdQuery(id))
    throw redirect({ to: '/jams/$jam/teams/$team', params: teamRef(team), replace: true })
  },
  pendingComponent: PageSpinner,
  errorComponent: TeamLoadError,
})
