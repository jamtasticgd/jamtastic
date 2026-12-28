import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { skillsQuery } from '@/entities/skill'
import { teamQuery } from '@/entities/team'
import { TeamLoadError, TeamPage } from '@/pages/team'
import { PageSpinner } from '@/shared/ui/spinner'

export const Route = createFileRoute('/jams/$jam/teams/$team')({
  loader: ({ context: { queryClient }, params }) =>
    Promise.all([
      queryClient.ensureQueryData({ ...teamQuery(params), revalidateIfStale: true }),
      queryClient.ensureQueryData(skillsQuery()),
    ]),
  pendingComponent: PageSpinner,
  errorComponent: TeamLoadError,
  component: function Team() {
    const { data } = useSuspenseQuery(teamQuery(Route.useParams()))
    return <TeamPage team={data} />
  },
})
