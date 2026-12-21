import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Clock, Crown, ExternalLink, UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { JamLink } from '@/components/jams/jam-link'
import { SkillList } from '@/components/skills'
import { ClosedBadge } from '@/components/teams/closed-badge'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'
import { ApiError } from '@/lib/api'
import { useIsAuthenticated } from '@/lib/auth'
import { teamQuery, useJoinTeam, useRemoveMembership } from '@/lib/queries'
import type { TeamDetail, TeamSummary } from '@/lib/types'
import { JAM_ENDED_MEMBERS_MESSAGE, jamStatus } from '@/lib/jams'

interface Props {
  teamId: string
  /** The card's data, shown while the full team loads. */
  summary?: TeamSummary
  onClose: () => void
}

export function TeamDetailsDialog({ teamId, summary, onClose }: Props) {
  const { data: team, isError, error } = useQuery(teamQuery(teamId))
  const title = team?.name ?? summary?.name ?? 'Time'

  return (
    <Dialog open onClose={onClose} title={title}>
      {team ? (
        <TeamDetails team={team} />
      ) : isError ? (
        <p className="text-sm text-ink/70">
          {error instanceof ApiError && error.status === 404
            ? 'Time não encontrado.'
            : 'Não foi possível carregar o time.'}
        </p>
      ) : (
        <div className="flex justify-center py-10">
          <Spinner className="size-7 text-primary-dark" />
        </div>
      )}
    </Dialog>
  )
}

function TeamDetails({ team }: { team: TeamDetail }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <JamLink jam={team.event} />
        {team.closed && <ClosedBadge />}
      </div>
      <p className="whitespace-pre-line text-ink/80">{team.description}</p>
      <section>
        <h3 className="mb-2 font-bold">Membros</h3>
        <ul className="space-y-2">
          {team.members.map((m) => (
            <li key={m.id} className="flex items-center gap-3">
              <span
                aria-hidden
                className="flex size-8 items-center justify-center rounded-full bg-sand text-sm font-bold"
              >
                {m.account.name.charAt(0).toUpperCase()}
              </span>
              <span className="font-medium">{m.account.name}</span>
              {m.kind === 'admin' && (
                <span className="inline-flex items-center gap-1 text-xs text-ink/60">
                  <Crown className="size-3.5 text-primary-dark" aria-hidden /> dono
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <section>
          <h3 className="mb-2 font-bold">Procurando</h3>
          <SkillList skills={team.skills} empty="Nenhuma habilidade específica." />
        </section>
        <TeamAction team={team} />
      </div>
    </div>
  )
}

function TeamAction({ team }: { team: TeamDetail }) {
  const authenticated = useIsAuthenticated()
  const join = useJoinTeam(team.id)
  const remove = useRemoveMembership(team.id)
  const membership = team.membership

  const run = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action()
      toast.success(success)
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Algo deu errado. Tente novamente.')
    }
  }

  const pageLink = (
    <Button asChild variant="outline">
      <Link to="/teams/$id" params={{ id: team.id }}>
        <ExternalLink className="size-4" aria-hidden /> Ver página do time
      </Link>
    </Button>
  )

  if (membership?.approved) return pageLink

  if (membership) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/30 px-3 py-1 text-sm font-medium">
          <Clock className="size-4" aria-hidden /> Aguardando aprovação
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={remove.isPending}
          onClick={() => run(() => remove.mutateAsync(membership.id), 'Pedido cancelado.')}
        >
          Cancelar pedido
        </Button>
      </div>
    )
  }

  if (jamStatus(team.event) === 'ended') {
    return <p className="text-sm text-ink/70">{JAM_ENDED_MEMBERS_MESSAGE}</p>
  }

  if (team.closed) {
    return <p className="text-sm text-ink/70">Este time está fechado e não aceita novos membros.</p>
  }

  if (!authenticated) {
    return (
      <p className="text-sm">
        <Link
          to="/login"
          search={{ redirect: `/teams/${team.id}` }}
          className="font-medium text-secondary hover:underline"
        >
          Entre
        </Link>{' '}
        para participar deste time.
      </p>
    )
  }

  return (
    <Button
      disabled={join.isPending}
      onClick={() =>
        run(
          async () => {
            const m = await join.mutateAsync()
            if (!m.approved) toast.info('Pedido enviado. Aguarde a aprovação do dono.')
          },
          team.approve_new_members ? 'Pedido enviado.' : 'Você entrou no time!',
        )
      }
    >
      <UserPlus className="size-4" aria-hidden /> Participar do time
    </Button>
  )
}
