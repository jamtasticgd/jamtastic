import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { Check, Clock, Crown, LogOut, Pencil, Trash2, UserPlus, X } from 'lucide-react'
import { toast } from 'sonner'
import { SkillList } from '@/components/skills'
import { ClosedBadge } from '@/components/teams/closed-badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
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

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card className="space-y-4 p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="flex flex-wrap items-center gap-3 text-3xl font-extrabold">
              {team.name}
              {team.closed && <ClosedBadge />}
            </h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-ink/70">
              <Crown className="size-4 text-primary-dark" aria-hidden />
              {team.owner.name}
            </p>
          </div>
          {isOwner && (
            <div className="flex gap-2">
              <Button asChild variant="outline" size="sm">
                <Link to="/teams/$id/edit" params={{ id: team.id }}>
                  <Pencil className="size-4" aria-hidden /> Editar
                </Link>
              </Button>
              <ConfirmDialog
                trigger={
                  <Button variant="danger" size="sm">
                    <Trash2 className="size-4" aria-hidden /> Excluir
                  </Button>
                }
                title="Excluir time?"
                description="Essa ação não pode ser desfeita. Todos os membros serão removidos."
                confirmLabel="Excluir time"
                onConfirm={() =>
                  run(async () => {
                    await deleteTeam.mutateAsync()
                    await navigate({ to: '/' })
                    // Only drop the cache once the page is gone, to avoid a 404 refetch flash.
                    queryClient.removeQueries({ queryKey: ['teams', team.id] })
                  }, 'Time excluído.')
                }
              />
            </div>
          )}
        </div>

        <p className="whitespace-pre-line text-ink/80">{team.description}</p>

        <section>
          <h2 className="mb-2 text-sm font-semibold tracking-wide text-ink/50 uppercase">
            Procurando
          </h2>
          <SkillList skills={team.skills} empty="Nenhuma habilidade específica." />
        </section>

        <div data-testid="team-actions" className="border-t border-ink/10 pt-4">
          {team.closed && !membership && (
            <p className="text-sm text-ink/70">
              Este time está fechado e não aceita novos membros.
            </p>
          )}
          {!authenticated && !team.closed && (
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
          {authenticated && isOwner && (
            <p className="text-sm text-ink/70">Você é o dono deste time.</p>
          )}
          {authenticated && !isOwner && !membership && !team.closed && (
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
          {isMember && !isOwner && membership && (
            <Button
              variant="outline"
              onClick={() => run(() => remove.mutateAsync(membership.id), 'Você saiu do time.')}
            >
              <LogOut className="size-4" aria-hidden /> Sair do time
            </Button>
          )}
        </div>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-lg font-bold">Membros ({team.members.length})</h2>
        <ul className="divide-y divide-ink/10">
          {team.members.map((m) => (
            <MemberRow
              key={m.id}
              member={m}
              action={
                isOwner && m.kind !== 'admin' ? (
                  <ConfirmDialog
                    trigger={
                      <Button variant="ghost" size="sm" aria-label={`Remover ${m.account.name}`}>
                        <X className="size-4" aria-hidden /> Remover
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
      </Card>

      {isOwner && (
        <Card className="space-y-3">
          <h2 className="text-lg font-bold">Pedidos pendentes</h2>
          {team.pending_members && team.pending_members.length > 0 ? (
            <ul className="divide-y divide-ink/10">
              {team.pending_members.map((m) => (
                <MemberRow
                  key={m.id}
                  member={m}
                  action={
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        aria-label={`Aprovar ${m.account.name}`}
                        onClick={() => run(() => approve.mutateAsync(m.id), 'Membro aprovado.')}
                      >
                        <Check className="size-4" aria-hidden /> Aprovar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        aria-label={`Rejeitar ${m.account.name}`}
                        onClick={() => run(() => remove.mutateAsync(m.id), 'Pedido rejeitado.')}
                      >
                        <X className="size-4" aria-hidden /> Rejeitar
                      </Button>
                    </div>
                  }
                />
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink/60">Nenhum pedido pendente.</p>
          )}
        </Card>
      )}
    </div>
  )
}

function MemberRow({ member, action }: { member: TeamMember; action?: React.ReactNode }) {
  return (
    <li className="flex items-center justify-between gap-3 py-2.5">
      <span className="flex items-center gap-3">
        <span
          aria-hidden
          className="flex size-9 items-center justify-center rounded-full bg-sand font-bold"
        >
          {member.account.name.charAt(0).toUpperCase()}
        </span>
        <span className="font-medium">{member.account.name}</span>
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
