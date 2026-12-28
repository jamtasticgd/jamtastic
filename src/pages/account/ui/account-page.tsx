import { useTranslation } from 'react-i18next'
import type { Account } from '@/entities/account'
import { ChangePasswordForm } from '@/features/auth'
import { ProfileForm } from '@/features/profile'

export function AccountPage({ account }: { account: Account }) {
  const { t } = useTranslation()
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-3xl font-extrabold">{t('profile.account')}</h1>
      <ProfileForm account={account} />
      <ChangePasswordForm />
    </div>
  )
}
