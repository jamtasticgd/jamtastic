import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { JamLink } from '@/components/jams/jam-link'
import { TeamForm } from '@/components/teams/team-form'
import { Card } from '@/components/ui/card'
import { PageSpinner } from '@/components/ui/spinner'
import { jamStatus } from '@/lib/jams'
import { eventsQuery, skillsQuery } from '@/lib/queries'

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
  component: function NewTeam() {
    const { jam: jamId } = Route.useSearch()
    const { data: jams } = useSuspenseQuery(eventsQuery)
    const navigate = useNavigate()
    const jam = jams.find((j) => j.id === jamId)

    if (!jam || jamStatus(jam) === 'ended') {
      return (
        <div className="py-20 text-center">
          <h1 className="text-2xl font-extrabold">
            {jam ? 'Esta jam já terminou' : 'Escolha uma jam para criar seu time'}
          </h1>
          <Link to="/" className="mt-4 inline-block font-medium text-secondary hover:underline">
            Ver as jams na página inicial
          </Link>
        </div>
      )
    }

    return (
      <Card className="mx-auto max-w-2xl space-y-4 p-8">
        <h1 className="sr-only">Novo time</h1>
        <p>
          <JamLink jam={jam} />
        </p>
        <TeamForm
          jamId={jam.id}
          onSaved={(team) => navigate({ to: '/teams/$id/created', params: { id: team.id } })}
        />
      </Card>
    )
  },
})
