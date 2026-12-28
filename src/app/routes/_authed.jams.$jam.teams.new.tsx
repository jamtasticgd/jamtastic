import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { eventsQuery } from '@/entities/jam'
import { skillsQuery } from '@/entities/skill'
import { NewTeamPage } from '@/pages/new-team'
import { PageSpinner } from '@/shared/ui/spinner'

export const Route = createFileRoute('/_authed/jams/$jam/teams/new')({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData({ ...eventsQuery, revalidateIfStale: true }),
      queryClient.ensureQueryData(skillsQuery()),
    ]),
  pendingComponent: PageSpinner,
  component: function NewTeamRoute() {
    const { jam: slug } = Route.useParams()
    const { data: jams } = useSuspenseQuery(eventsQuery)
    return <NewTeamPage jam={jams.find((j) => j.slug === slug)} />
  },
})
