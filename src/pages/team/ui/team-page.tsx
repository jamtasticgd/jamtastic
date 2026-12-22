import { Link } from '@tanstack/react-router'
import type { TeamDetail } from '@/entities/team'
import { ApiError } from '@/shared/api/client'
import { Card } from '@/shared/ui/card'
import { TeamDetailView } from './team-detail-view'

export function TeamPage({ team }: { team: TeamDetail }) {
  return (
    <Card className="mx-auto max-w-2xl p-8">
      <TeamDetailView team={team} />
    </Card>
  )
}

export function TeamLoadError({ error }: { error: unknown }) {
  return (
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
  )
}
