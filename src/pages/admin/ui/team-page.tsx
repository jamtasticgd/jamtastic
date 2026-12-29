import { useTranslation } from 'react-i18next'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { Clock, Crown, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { JamLink } from '@/entities/jam'
import { SkillList } from '@/entities/skill'
import { adminTeamQuery, ClosedBadge, teamRef, type AdminTeamDetail } from '@/entities/team'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { ConfirmDialog } from '@/shared/ui/confirm-dialog'
import { useAdminDeleteTeam, useAdminRemoveMembership } from '@/features/admin'
import { errorMessage, isMissing, useFormatDate } from './format'

export function AdminTeamPage({ team }: { team: AdminTeamDetail }) {
  const { t } = useTranslation()
  const formatDate = useFormatDate()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const deleteTeam = useAdminDeleteTeam()
  const removeMember = useAdminRemoveMembership(team.id)

  const run = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action()
      toast.success(success)
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }

  return (
    <div className="space-y-6">
      <Card className="space-y-4 p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="flex flex-wrap items-center gap-2 text-3xl font-extrabold">
              {team.name}
              {team.closed && <ClosedBadge />}
            </h1>
            <JamLink jam={team.event} />
            <p className="mt-1 text-sm text-ink/70">
              {t('admin.teams.createdOn', { date: formatDate(team.created_at) })} ·{' '}
              <Link
                to="/jams/$jam/teams/$team"
                params={teamRef(team)}
                className="text-secondary hover:underline"
              >
                {t('team.seePage')}
              </Link>
            </p>
          </div>
          <ConfirmDialog
            trigger={
              <Button variant="danger" size="sm">
                <Trash2 className="size-4" aria-hidden /> {t('team.deleteConfirm')}
              </Button>
            }
            title={t('admin.teams.deleteTitle', { name: team.name })}
            description={t('admin.teams.deleteDescription')}
            confirmLabel={t('team.deleteConfirm')}
            onConfirm={async () => {
              try {
                await deleteTeam.mutateAsync(team.id)
                toast.success(t('team.deleted'))
              } catch (error) {
                toast.error(errorMessage(error))
                if (!isMissing(error)) return
              }
              await navigate({ to: '/admin/teams' })
              queryClient.removeQueries({ queryKey: adminTeamQuery(team.id).queryKey })
            }}
          />
        </div>
        <p className="whitespace-pre-line text-ink/80">{team.description}</p>
        <section>
          <h2 className="mb-2 text-sm font-semibold tracking-wide text-ink/50 uppercase">
            {t('team.lookingFor')}
          </h2>
          <SkillList skills={team.skills} empty={t('team.noSpecificSkill')} />
        </section>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-lg font-bold">
          {t('admin.teams.members', { count: team.members.length })}
        </h2>
        <ul className="divide-y divide-ink/10">
          {team.members.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
              <div className="text-sm">
                <Link
                  to="/admin/accounts/$id"
                  params={{ id: m.account.id }}
                  className="font-medium text-secondary hover:underline"
                >
                  {m.account.name}
                </Link>
                <span className="ml-2 inline-flex items-center gap-1 text-xs text-ink/60">
                  {m.kind === 'admin' ? (
                    <>
                      <Crown className="size-3.5 text-primary-dark" aria-hidden /> {t('team.owner')}
                    </>
                  ) : (
                    !m.approved && (
                      <>
                        <Clock className="size-3.5" aria-hidden /> {t('team.awaitingApproval')}
                      </>
                    )
                  )}
                </span>
                <span className="block text-ink/60">
                  {m.account.email}
                  {m.account.telegram && ` · ${t('profile.telegram')}: ${m.account.telegram}`}
                </span>
              </div>
              {m.kind !== 'admin' && (
                <ConfirmDialog
                  trigger={
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={t('team.removeNamed', { name: m.account.name })}
                    >
                      <X className="size-4" aria-hidden /> {t('team.remove')}
                    </Button>
                  }
                  title={t('team.removeTitle', { name: m.account.name })}
                  description={t('team.removeDescription')}
                  confirmLabel={t('team.remove')}
                  onConfirm={() => run(() => removeMember.mutateAsync(m.id), t('team.removed'))}
                />
              )}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
