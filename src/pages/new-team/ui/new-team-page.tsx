import { Link, useNavigate } from '@tanstack/react-router'
import { JamLink, jamStatus, type JamEvent } from '@/entities/jam'
import { teamRef } from '@/entities/team'
import { TeamForm } from '@/features/team-editor'
import { Card } from '@/shared/ui/card'

/** Creates a team in `jam`, or explains why it can't (there is no such jam, or it has ended). */
export function NewTeamPage({ jam }: { jam?: JamEvent }) {
  const navigate = useNavigate()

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
        jamSlug={jam.slug}
        onSaved={(team) =>
          navigate({ to: '/jams/$jam/teams/$team/created', params: teamRef(team) })
        }
      />
    </Card>
  )
}
