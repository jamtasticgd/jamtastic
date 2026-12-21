import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import { TeamDetailView } from '@/components/teams/team-detail-view'
import { Card } from '@/components/ui/card'
import { PageSpinner } from '@/components/ui/spinner'
import { ApiError } from '@/lib/api'
import { skillsQuery, teamQuery } from '@/lib/queries'

export const Route = createFileRoute('/teams/$id')({
  loader: ({ context: { queryClient }, params: { id } }) =>
    Promise.all([
      queryClient.ensureQueryData({ ...teamQuery(id), revalidateIfStale: true }),
      queryClient.ensureQueryData(skillsQuery),
    ]),
  pendingComponent: PageSpinner,
  errorComponent: ({ error }) => (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-extrabold">
        {error instanceof ApiError && error.status === 404
          ? 'Time não encontrado'
          : 'Não foi possível carregar o time'}
      </h1>
      <Link to="/" className="mt-4 inline-block font-medium text-secondary hover:underline">
        Voltar para o início
      </Link>
    </div>
  ),
  component: function TeamPage() {
    const { id } = Route.useParams()
    const { data } = useSuspenseQuery(teamQuery(id))
    return (
      <Card className="mx-auto max-w-2xl p-8">
        <TeamDetailView team={data} />
      </Card>
    )
  },
})
