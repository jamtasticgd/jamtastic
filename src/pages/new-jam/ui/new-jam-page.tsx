import { useTranslation } from 'react-i18next'
import { useNavigate } from '@tanstack/react-router'
import { AdminOnly, type Account } from '@/entities/account'
import { JamForm } from '@/features/jam-editor'
import { Card } from '@/shared/ui/card'

/** Creates a jam. Only admins can; everyone else sees why, with a link home. */
export function NewJamPage({ me }: { me: Account }) {
  const { t } = useTranslation()
  const navigate = useNavigate()

  return (
    <AdminOnly me={me} message={t('jam.adminsOnly.create')}>
      <Card className="mx-auto max-w-2xl space-y-4 p-8">
        <h1 className="text-2xl font-extrabold">{t('jam.new')}</h1>
        <JamForm onSaved={(jam) => navigate({ to: '/', search: { jam: jam.slug } })} />
      </Card>
    </AdminOnly>
  )
}
