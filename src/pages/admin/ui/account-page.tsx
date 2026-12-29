import { useTranslation } from 'react-i18next'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { Clock, Crown, ShieldCheck, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { SkillList } from '@/entities/skill'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { ConfirmDialog } from '@/shared/ui/confirm-dialog'
import { adminAccountQuery, type AdminAccountDetail } from '@/entities/account'
import { useAdminDeleteAccount } from '@/features/admin'
import { errorMessage, isMissing, useFormatDate } from './format'

export function AdminAccountPage({ account }: { account: AdminAccountDetail }) {
  const { t } = useTranslation()
  const formatDate = useFormatDate()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const deleteAccount = useAdminDeleteAccount()
  const ownedTeams = account.memberships.filter((m) => m.kind === 'admin')

  const onDelete = async () => {
    try {
      await deleteAccount.mutateAsync(account.id)
      toast.success(t('admin.accounts.deleted'))
    } catch (error) {
      toast.error(errorMessage(error))
      if (!isMissing(error)) return
    }
    await navigate({ to: '/admin/accounts' })
    queryClient.removeQueries({ queryKey: adminAccountQuery(account.id).queryKey })
  }

  return (
    <div className="space-y-6">
      <Card className="space-y-4 p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-3xl font-extrabold">
              {account.name}
              {account.admin && (
                <ShieldCheck
                  className="size-6 text-primary-dark"
                  aria-label={t('admin.accounts.admin')}
                />
              )}
            </h1>
            <p className="mt-1 text-sm text-ink/70">
              {t(`admin.accounts.statuses.${account.status}`)} ·{' '}
              {t('admin.accounts.createdOn', { date: formatDate(account.created_at) })}
            </p>
          </div>
          {!account.admin && (
            <ConfirmDialog
              trigger={
                <Button variant="danger" size="sm">
                  <Trash2 className="size-4" aria-hidden /> {t('admin.accounts.delete')}
                </Button>
              }
              title={t('admin.accounts.deleteTitle', { name: account.name })}
              description={t('admin.accounts.deleteDescription', { count: ownedTeams.length })}
              confirmLabel={t('admin.accounts.delete')}
              onConfirm={onDelete}
            />
          )}
        </div>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-ink/50">{t('auth.email')}</dt>
            <dd>{account.email}</dd>
          </div>
          <div>
            <dt className="font-semibold text-ink/50">{t('profile.telegram')}</dt>
            <dd>{account.telegram ?? '—'}</dd>
          </div>
        </dl>
        <section>
          <h2 className="mb-2 text-sm font-semibold tracking-wide text-ink/50 uppercase">
            {t('admin.accounts.skills')}
          </h2>
          <SkillList skills={account.skills} empty={t('admin.accounts.noSkills')} />
        </section>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-lg font-bold">
          {t('admin.accounts.teams', { count: account.memberships.length })}
        </h2>
        {account.memberships.length === 0 ? (
          <p className="text-sm text-ink/60">{t('admin.accounts.noTeams')}</p>
        ) : (
          <ul className="divide-y divide-ink/10">
            {account.memberships.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="text-sm">
                  <Link
                    to="/admin/teams/$id"
                    params={{ id: m.team.id }}
                    className="font-medium text-secondary hover:underline"
                  >
                    {m.team.name}
                  </Link>
                  <span className="block text-ink/60">{m.team.event.name}</span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs text-ink/60">
                  {m.kind === 'admin' ? (
                    <>
                      <Crown className="size-3.5 text-primary-dark" aria-hidden /> {t('team.owner')}
                    </>
                  ) : m.approved ? (
                    t('admin.accounts.member')
                  ) : (
                    <>
                      <Clock className="size-3.5" aria-hidden /> {t('team.awaitingApproval')}
                    </>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
