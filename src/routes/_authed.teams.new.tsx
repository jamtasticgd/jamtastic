import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { TeamForm } from '@/components/teams/team-form'
import { Card } from '@/components/ui/card'
import { skillsQuery } from '@/lib/queries'

export const Route = createFileRoute('/_authed/teams/new')({
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(skillsQuery),
  component: function NewTeam() {
    const navigate = useNavigate()
    return (
      <Card className="mx-auto max-w-2xl p-8">
        <h1 className="sr-only">Novo time</h1>
        <TeamForm
          onSaved={(team) => navigate({ to: '/teams/$id/created', params: { id: team.id } })}
        />
      </Card>
    )
  },
})
