import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, Navigate } from '@tanstack/react-router'
import { TeamCreated } from '@/components/teams/team-created'
import { PageSpinner } from '@/components/ui/spinner'
import { teamQuery } from '@/lib/queries'

export const Route = createFileRoute('/_authed/teams/$id/created')({
  loader: ({ context: { queryClient }, params: { id } }) =>
    queryClient.ensureQueryData(teamQuery(id)),
  pendingComponent: PageSpinner,
  component: function Created() {
    const { id } = Route.useParams()
    const { data: team } = useSuspenseQuery(teamQuery(id))
    if (team.membership?.kind !== 'admin') return <Navigate to="/teams/$id" params={{ id }} />
    return <TeamCreated team={team} />
  },
})
