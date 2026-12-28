import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from '@tanstack/react-router'
import { AdminOnly, type Account } from '@/entities/account'
import type { JamEvent } from '@/entities/jam'
import { JamForm } from '@/features/jam-editor'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'

/** Changes `jam`, or says there is no such jam. Only admins can; everyone else sees why. */
export function EditJamPage({ me, jam }: { me: Account; jam?: JamEvent }) {
  const { t } = useTranslation()
  const navigate = useNavigate()

  return (
    <AdminOnly me={me} message={t('jam.adminsOnly.edit')}>
      {jam ? (
        <Card className="mx-auto max-w-2xl space-y-4 p-8">
          <h1 className="text-2xl font-extrabold">{t('jam.edit')}</h1>
          <JamForm
            key={jam.id}
            jam={jam}
            onSaved={() => navigate({ to: '/jams' })}
            extraActions={
              <Button asChild variant="outline">
                <Link to="/jams">{t('common.cancel')}</Link>
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="py-20 text-center">
          <h1 className="text-2xl font-extrabold">{t('jam.notFound')}</h1>
          <Link to="/jams" className="mt-4 inline-block font-medium text-secondary hover:underline">
            {t('jam.seeAll')}
          </Link>
        </div>
      )}
    </AdminOnly>
  )
}
