import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { Check, Clock, Crown, LogOut, Trash2, UserMinus, UserPlus, X } from 'lucide-react'
import { toast } from 'sonner'
import { JAM_ENDED_MEMBERS_MESSAGE, JamLink, jamStatus } from '@/entities/jam'
import { SkillPicker } from '@/entities/skill'
import {
  ClosedBadge,
  teamKeys,
  teamPagePath,
  teamRef,
  type TeamDetail,
  type TeamMember,
} from '@/entities/team'
import { TeamForm, useDeleteTeam } from '@/features/team-editor'
import { useApproveMembership, useJoinTeam, useRemoveMembership } from '@/features/team-membership'
import { ApiError } from '@/shared/api/client'
import { useIsAuthenticated } from '@/shared/api/session'
import { Button } from '@/shared/ui/button'
import { ConfirmDialog } from '@/shared/ui/confirm-dialog'
import { FormField } from '@/shared/ui/form-field'
import { Input, Textarea } from '@/shared/ui/input'

function errorMessage(error: unknown) {
  return error instanceof ApiError ? error.message : 'Algo deu errado. Tente novamente.'
}

export function TeamDetailView({ team }: { team: TeamDetail }) {
  const authenticated = useIsAuthenticated()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const ref = teamRef(team)
  const join = useJoinTeam(ref)
  const remove = useRemoveMembership(ref)
  const approve = useApproveMembership(ref)
  const deleteTeam = useDeleteTeam(ref)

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
                  await navigate({ to: '/', search: { jam: team.event.slug } })
                  queryClient.removeQueries({ queryKey: teamKeys.detail(ref) })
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
        <h2 className="sr-only">{team.name}</h2>
        <p className="flex flex-wrap items-center gap-3">
          <JamLink jam={team.event} />
          {team.closed && <ClosedBadge />}
        </p>
      </div>

      <FormField label="Meu time se chama">
        <Input readOnly value={team.name} className="bg-ink/5" />
      </FormField>
      <FormField label="Pretendemos fazer">
        <Textarea readOnly rows={7} value={team.description} className="resize-none bg-ink/5" />
      </FormField>

      <div className="space-y-2">
        <p className="text-sm font-medium">E por isso procuramos pessoas com habilidades em</p>
        {team.skills.length > 0 ? (
          <SkillPicker
            readOnly
            value={team.skills}
            label="E por isso procuramos pessoas com habilidades em"
          />
        ) : (
          <p className="text-sm text-ink/60">Qualquer habilidade</p>
        )}
      </div>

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
              search={{ redirect: teamPagePath(ref) }}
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
