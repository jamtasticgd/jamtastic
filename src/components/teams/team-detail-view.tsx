import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { Check, Clock, Crown, LogOut, Trash2, UserMinus, UserPlus, X } from 'lucide-react'
import { toast } from 'sonner'
import { JamLink } from '@/components/jams/jam-link'
import { SkillList } from '@/components/skills'
import { ClosedBadge } from '@/components/teams/closed-badge'
import { TeamForm } from '@/components/teams/team-form'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { ApiError } from '@/lib/api'
import { useIsAuthenticated } from '@/lib/auth'
import {
  useApproveMembership,
  useDeleteTeam,
  useJoinTeam,
  useRemoveMembership,
} from '@/lib/queries'
import type { TeamDetail, TeamMember } from '@/lib/types'
import { JAM_ENDED_MEMBERS_MESSAGE, jamStatus } from '@/lib/jams'

function errorMessage(error: unknown) {
  return error instanceof ApiError ? error.message : 'Algo deu errado. Tente novamente.'
}

export function TeamDetailView({ team }: { team: TeamDetail }) {
  const authenticated = useIsAuthenticated()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const join = useJoinTeam(team.id)
  const remove = useRemoveMembership(team.id)
  const approve = useApproveMembership(team.id)
  const deleteTeam = useDeleteTeam(team.id)

  const membership = team.membership
  const isOwner = authenticated && membership?.kind === 'admin'
  const isMember = membership?.approved === true
  const isPending = membership !== null && !membership.approved

  const run = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action()
      toast.success(success)
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }

  const pendingMembers = team.pending_members ?? []
  const jamEnded = jamStatus(team.event) === 'ended'
  const takesMembers = !team.closed && !jamEnded

  if (isOwner) {
    return (
      <div>
        <h2 className="sr-only">{team.name}</h2>
        <p className="mb-4">
          <JamLink jam={team.event} />
        </p>
        <TeamForm
          key={team.id}
          team={team}
          onSaved={() => undefined}
          extraActions={
            <ConfirmDialog
              trigger={
                <Button type="button" variant="danger">
                  <Trash2 className="size-4" aria-hidden /> Excluir
                </Button>
              }
              title="Excluir time?"
              description="Essa ação não pode ser desfeita. Todos os membros serão removidos."
              confirmLabel="Excluir time"
              onConfirm={() =>
                run(async () => {
                  await deleteTeam.mutateAsync()
                  await navigate({ to: '/', search: { jam: team.event.id } })
                  queryClient.removeQueries({ queryKey: ['teams', team.id] })
                }, 'Time excluído.')
              }
            />
          }
        >
          <section className="space-y-2">
            <h3 className="text-sm font-bold">Membros</h3>
            <ul>
              {team.members.map((m) => (
                <MemberRow
                  key={m.id}
                  member={m}
                  action={
                    m.kind !== 'admin' ? (
                      <ConfirmDialog
                        trigger={
                          <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            aria-label={`Remover ${m.account.name}`}
                          >
                            <UserMinus className="size-4" aria-hidden /> Remover
                          </Button>
                        }
                        title={`Remover ${m.account.name}?`}
                        description="A pessoa será removida do time."
                        confirmLabel="Remover"
                        onConfirm={() => run(() => remove.mutateAsync(m.id), 'Membro removido.')}
                      />
                    ) : null
                  }
                />
              ))}
            </ul>
          </section>
          {pendingMembers.length > 0 && (
            <section className="space-y-2">
              <h3 className="text-sm font-bold">Solicitações</h3>
              {jamEnded && (
                <p className="text-sm text-ink/70">
                  Esta jam já terminou: os pedidos não podem mais ser aprovados.
                </p>
              )}
              <ul>
                {pendingMembers.map((m) => (
                  <MemberRow
                    key={m.id}
                    member={m}
                    action={
                      <div className="flex gap-2">
                        {!jamEnded && (
                          <Button
                            type="button"
                            size="sm"
                            aria-label={`Aprovar ${m.account.name}`}
                            onClick={() => run(() => approve.mutateAsync(m.id), 'Membro aprovado.')}
                          >
                            <Check className="size-4" aria-hidden />
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          aria-label={`Rejeitar ${m.account.name}`}
                          onClick={() => run(() => remove.mutateAsync(m.id), 'Pedido rejeitado.')}
                        >
                          <X className="size-4" aria-hidden />
                        </Button>
                      </div>
                    }
                  />
                ))}
              </ul>
            </section>
          )}
        </TeamForm>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="flex flex-wrap items-center gap-3 text-2xl font-extrabold">
          {team.name}
          {team.closed && <ClosedBadge />}
        </h2>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-ink/70">
          <Crown className="size-4 text-primary-dark" aria-hidden />
          {team.owner.name}
        </p>
        <p className="mt-1">
          <JamLink jam={team.event} />
        </p>
      </div>

      <section className="space-y-1">
        <h3 className="text-sm font-bold">Pretendemos fazer</h3>
        <p className="whitespace-pre-line text-ink/80">{team.description}</p>
      </section>

      <section className="space-y-2">
        <h3 className="text-sm font-bold">E por isso procuramos pessoas com habilidades em</h3>
        <SkillList skills={team.skills} empty="Nenhuma habilidade específica." />
      </section>

      <section className="space-y-2">
        <h3 className="text-sm font-bold">Membros</h3>
        <ul>
          {team.members.map((m) => (
            <MemberRow key={m.id} member={m} />
          ))}
        </ul>
      </section>

      <div data-testid="team-actions" className="flex justify-end border-t border-ink/10 pt-4">
        {!takesMembers && !membership && (
          <p className="text-sm text-ink/70">
            {jamEnded
              ? JAM_ENDED_MEMBERS_MESSAGE
              : 'Este time está fechado e não aceita novos membros.'}
          </p>
        )}
        {!authenticated && takesMembers && (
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
        )}
        {authenticated && !membership && takesMembers && (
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
        )}
        {isPending && membership && (
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/30 px-3 py-1 text-sm font-medium">
              <Clock className="size-4" aria-hidden /> Aguardando aprovação
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => run(() => remove.mutateAsync(membership.id), 'Pedido cancelado.')}
            >
              Cancelar pedido
            </Button>
          </div>
        )}
        {isMember && membership && (
          <ConfirmDialog
            trigger={
              <Button variant="danger">
                <LogOut className="size-4" aria-hidden /> Sair do time
              </Button>
            }
            title="Sair do time?"
            description="Você deixará de fazer parte deste time."
            confirmLabel="Sair do time"
            onConfirm={() => run(() => remove.mutateAsync(membership.id), 'Você saiu do time.')}
          />
        )}
      </div>
    </div>
  )
}

function MemberRow({ member, action }: { member: TeamMember; action?: React.ReactNode }) {
  return (
    <li className="flex items-center justify-between gap-3 py-1.5">
      <span className="flex items-center gap-3">
        <span
          aria-hidden
          className="flex size-9 items-center justify-center rounded-full bg-secondary/15 font-bold text-secondary"
        >
          {member.account.name.charAt(0).toUpperCase()}
        </span>
        <span className="font-bold">{member.account.name}</span>
        {member.kind === 'admin' && (
          <span className="inline-flex items-center gap-1 text-xs text-ink/60">
            <Crown className="size-3.5 text-primary-dark" aria-hidden /> dono
          </span>
        )}
      </span>
      {action}
    </li>
  )
}
