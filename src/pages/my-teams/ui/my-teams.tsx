import { useTranslation } from 'react-i18next'
import { Link } from '@tanstack/react-router'
import { Clock, FileText, Plus, Search } from 'lucide-react'
import { ClosedBadge, teamRef, type MyTeam } from '@/entities/team'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'

export function MyTeams({ teams }: { teams: MyTeam[] }) {
  const { t } = useTranslation()
  const owned = teams.filter((t) => t.membership.kind === 'admin')
  const joined = teams.filter((t) => t.membership.kind !== 'admin')

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold">{t('myTeams.title')}</h1>
      <div className="grid gap-8 md:grid-cols-2">
        <TeamSection
          title={t('myTeams.owned')}
          teams={owned}
          empty={
            <EmptyState text={t('myTeams.ownedEmpty')}>
              <Button asChild size="sm">
                <Link to="/">
                  <Plus className="size-4" aria-hidden /> {t('myTeams.create')}
                </Link>
              </Button>
            </EmptyState>
          }
        />
        <TeamSection
          title={t('myTeams.joined')}
          teams={joined}
          empty={
            <EmptyState text={t('myTeams.joinedEmpty')}>
              <Button asChild variant="outline" size="sm">
                <Link to="/">
                  <Search className="size-4" aria-hidden /> {t('myTeams.find')}
                </Link>
              </Button>
            </EmptyState>
          }
        />
      </div>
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
  const { t } = useTranslation()
  return (
    <Card className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <div className="w-full">
          <h3 className="font-bold break-words">{team.name}</h3>
          <p className="text-xs text-ink/60">{team.event.name}</p>
        </div>
        {team.closed && <ClosedBadge />}
        {!team.membership.approved && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/30 px-3 py-1 text-sm font-medium">
            <Clock className="size-4" aria-hidden /> {t('team.awaitingApproval')}
          </span>
        )}
      </div>
      <Button asChild size="sm">
        <Link
          to="/jams/$jam/teams/$team"
          params={teamRef(team)}
          aria-label={t('myTeams.viewNamed', { name: team.name })}
        >
          <FileText className="size-4" aria-hidden /> {t('myTeams.view')}
        </Link>
      </Button>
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
