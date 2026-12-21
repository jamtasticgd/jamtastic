import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { TeamForm } from '@/components/teams/team-form'
import { skillsQuery } from '@/lib/queries'

export const Route = createFileRoute('/_authed/teams/new')({
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(skillsQuery),
  component: function NewTeam() {
    const navigate = useNavigate()
    return (
      <TeamForm
        onSaved={(team) => navigate({ to: '/teams/$id/created', params: { id: team.id } })}
      />
    )
  },
})
