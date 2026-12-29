import { useTranslation } from 'react-i18next'
import { Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { ConfirmDialog } from '@/shared/ui/confirm-dialog'
import type { Company } from '@/entities/company'
import { useAdminDeleteCompany } from '@/features/admin'
import { errorMessage } from './format'

export function AdminCompaniesPage({ companies }: { companies: Company[] }) {
  const { t } = useTranslation()
  return (
    <>
      <h1 className="sr-only">{t('admin.companies.title')}</h1>
      <CompaniesList companies={companies} />
    </>
  )
}

function CompaniesList({ companies }: { companies: Company[] }) {
  const { t } = useTranslation()
  const deleteCompany = useAdminDeleteCompany()

  if (companies.length === 0) {
    return <p className="py-12 text-center text-ink/60">{t('admin.companies.none')}</p>
  }
  return (
    <Card className="p-0">
      <ul className="divide-y divide-ink/10">
        {companies.map((company) => (
          <li
            key={company.id}
            className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"
          >
            <div className="text-sm">
              <p className="font-medium">{company.name}</p>
              <p className="text-ink/60">
                {[company.email, company.url].filter(Boolean).join(' · ') ||
                  t('admin.companies.noContact')}
              </p>
            </div>
            <ConfirmDialog
              trigger={
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={t('admin.companies.deleteNamed', { name: company.name })}
                >
                  <Trash2 className="size-4" aria-hidden /> {t('admin.companies.delete')}
                </Button>
              }
              title={t('admin.companies.deleteTitle', { name: company.name })}
              description={t('admin.companies.deleteDescription')}
              confirmLabel={t('admin.companies.delete')}
              onConfirm={async () => {
                try {
                  await deleteCompany.mutateAsync(company.id)
                  toast.success(t('admin.companies.deleted'))
                } catch (error) {
                  toast.error(errorMessage(error))
                }
              }}
            />
          </li>
        ))}
      </ul>
    </Card>
  )
}
