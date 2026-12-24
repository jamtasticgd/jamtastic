import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, Navigate } from '@tanstack/react-router'
import { teamQuery } from '@/entities/team'
import { TeamCreated } from '@/features/team-editor'
import { PageSpinner } from '@/shared/ui/spinner'

export const Route = createFileRoute('/_authed/jams/$jam/teams/$team/created')({
  loader: ({ context: { queryClient }, params }) => queryClient.ensureQueryData(teamQuery(params)),
  pendingComponent: PageSpinner,
  component: function Created() {
    const params = Route.useParams()
    const { data: team } = useSuspenseQuery(teamQuery(params))
    if (team.membership?.kind !== 'admin')
      return <Navigate to="/jams/$jam/teams/$team" params={params} />
    return <TeamCreated team={team} />
  },
})
