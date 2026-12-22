import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { eventsQuery } from '@/entities/jam'
import { skillsQuery } from '@/entities/skill'
import { NewTeamPage } from '@/pages/new-team'
import { PageSpinner } from '@/shared/ui/spinner'

export const Route = createFileRoute('/_authed/teams/new')({
  validateSearch: (search: Record<string, unknown>): { jam?: string } => ({
    jam: typeof search.jam === 'string' && /^[\w-]+$/.test(search.jam) ? search.jam : undefined,
  }),
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData({ ...eventsQuery, revalidateIfStale: true }),
      queryClient.ensureQueryData(skillsQuery),
    ]),
  pendingComponent: PageSpinner,
  component: function NewTeamRoute() {
    const { jam: jamId } = Route.useSearch()
    const { data: jams } = useSuspenseQuery(eventsQuery)
    return <NewTeamPage jam={jams.find((j) => j.id === jamId)} />
  },
})
