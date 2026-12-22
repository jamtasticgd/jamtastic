import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { skillsQuery } from '@/entities/skill'
import { teamQuery } from '@/entities/team'
import { TeamLoadError, TeamPage } from '@/pages/team'
import { PageSpinner } from '@/shared/ui/spinner'

export const Route = createFileRoute('/teams/$id')({
  loader: ({ context: { queryClient }, params: { id } }) =>
    Promise.all([
      queryClient.ensureQueryData({ ...teamQuery(id), revalidateIfStale: true }),
      queryClient.ensureQueryData(skillsQuery),
    ]),
  pendingComponent: PageSpinner,
  errorComponent: TeamLoadError,
  component: function Team() {
    const { id } = Route.useParams()
    const { data } = useSuspenseQuery(teamQuery(id))
    return <TeamPage team={data} />
  },
})
