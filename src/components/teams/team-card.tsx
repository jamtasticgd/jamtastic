import { Link } from '@tanstack/react-router'
import { Crown, Users } from 'lucide-react'
import { ClosedBadge } from '@/components/teams/closed-badge'
import { Card } from '@/components/ui/card'
import { SkillList } from '@/components/skills'
import { cn, excerpt } from '@/lib/utils'
import type { TeamSummary } from '@/lib/types'

export function TeamCard({ team }: { team: TeamSummary }) {
  return (
    <Card
      className={cn(
        'relative flex flex-col gap-3 transition-shadow hover:shadow-md',
        team.closed && 'bg-ink/5',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-lg font-bold">
          <Link to="/teams/$id" params={{ id: team.id }} className="after:absolute after:inset-0">
            {team.name}
          </Link>
        </h2>
        {team.closed && <ClosedBadge />}
      </div>
      <p className="flex-1 text-sm text-ink/70">{excerpt(team.description)}</p>
      <div>
        <p className="mb-1.5 text-xs font-semibold tracking-wide text-ink/50 uppercase">
          Procurando
        </p>
        <SkillList skills={team.skills} empty="Nenhuma habilidade específica" />
      </div>
      <div className="flex items-center justify-between text-sm text-ink/70">
        <span className="flex items-center gap-1.5">
          <Users className="size-4" aria-hidden />
          {team.members_count} {team.members_count === 1 ? 'membro' : 'membros'}
        </span>
        <span className="flex items-center gap-1.5">
          <Crown className="size-4 text-primary-dark" aria-hidden />
          {team.owner.name}
        </span>
      </div>
    </Card>
  )
}
