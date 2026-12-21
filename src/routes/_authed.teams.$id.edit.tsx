import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { TeamForm } from '@/components/teams/team-form'
import { PageSpinner } from '@/components/ui/spinner'
import { skillsQuery, teamQuery } from '@/lib/queries'

export const Route = createFileRoute('/_authed/teams/$id/edit')({
  loader: ({ context: { queryClient }, params: { id } }) =>
    Promise.all([
      queryClient.ensureQueryData({ ...teamQuery(id), revalidateIfStale: true }),
      queryClient.ensureQueryData(skillsQuery),
    ]),
  pendingComponent: PageSpinner,
  component: function EditTeam() {
    const { id } = Route.useParams()
    const { data: team } = useSuspenseQuery(teamQuery(id))
    const navigate = useNavigate()
    if (team.membership?.kind !== 'admin') {
      return (
        <div className="py-20 text-center">
          <h1 className="text-2xl font-extrabold">Apenas o dono pode editar este time</h1>
          <Link
            to="/teams/$id"
            params={{ id }}
            className="mt-4 inline-block font-medium text-secondary hover:underline"
          >
            Voltar para o time
          </Link>
        </div>
      )
    }
    return <TeamForm team={team} onSaved={() => navigate({ to: '/teams/$id', params: { id } })} />
  },
})
