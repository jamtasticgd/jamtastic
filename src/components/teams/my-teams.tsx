import { Link } from '@tanstack/react-router'
import { Clock, Plus, Search, Users } from 'lucide-react'
import { SkillList } from '@/components/skills'
import { ClosedBadge } from '@/components/teams/closed-badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import type { MyTeam } from '@/lib/types'

export function MyTeams({ teams }: { teams: MyTeam[] }) {
  const owned = teams.filter((t) => t.membership.kind === 'admin')
  const joined = teams.filter((t) => t.membership.kind !== 'admin')

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <h1 className="text-3xl font-extrabold">Meus times</h1>
      <TeamSection
        title="Criados por mim"
        teams={owned}
        empty={
          <EmptyState text="Você ainda não criou nenhum time.">
            <Button asChild size="sm">
              <Link to="/teams/new">
                <Plus className="size-4" aria-hidden /> Criar time
              </Link>
            </Button>
          </EmptyState>
        }
      />
      <TeamSection
        title="Participando"
        teams={joined}
        empty={
          <EmptyState text="Você ainda não participa de nenhum time.">
            <Button asChild variant="outline" size="sm">
              <Link to="/">
                <Search className="size-4" aria-hidden /> Encontrar um time
              </Link>
            </Button>
          </EmptyState>
        }
      />
    </div>
  )
}

function TeamSection({
  title,
  teams,
  empty,
}: {
  title: string
  teams: MyTeam[]
  empty: React.ReactNode
}) {
  return (
    <section aria-label={title} className="space-y-3">
      <h2 className="text-xl font-bold">{title}</h2>
      {teams.length === 0 ? (
        empty
      ) : (
        <ul className="space-y-3">
          {teams.map((team) => (
            <li key={team.id}>
              <MyTeamRow team={team} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function MyTeamRow({ team }: { team: MyTeam }) {
  return (
    <Card className="relative flex flex-wrap items-center justify-between gap-4 transition-shadow hover:shadow-md">
      <div className="space-y-2">
        <h3 className="text-lg font-bold">
          <Link to="/teams/$id" params={{ id: team.id }} className="after:absolute after:inset-0">
            {team.name}
          </Link>
        </h3>
        <p className="flex items-center gap-1.5 text-sm text-ink/70">
          <Users className="size-4" aria-hidden />
          {team.members_count} {team.members_count === 1 ? 'membro' : 'membros'}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {team.closed && <ClosedBadge />}
        {!team.membership.approved && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/30 px-3 py-1 text-sm font-medium">
            <Clock className="size-4" aria-hidden /> Aguardando aprovação
          </span>
        )}
        <SkillList skills={team.skills} />
      </div>
    </Card>
  )
}

function EmptyState({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <Card className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-ink/60">{text}</p>
      {children}
    </Card>
  )
}
