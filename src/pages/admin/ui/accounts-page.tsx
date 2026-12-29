import { useTranslation } from 'react-i18next'
import { Link } from '@tanstack/react-router'
import { ShieldCheck } from 'lucide-react'
import { Card } from '@/shared/ui/card'
import type { AdminAccount } from '@/entities/account'
import type { ListSearch, PageMeta } from '@/shared/api/admin'
import { useFormatDate } from './format'
import { Pager, SearchForm, useLeaveEmptyPage } from './list-controls'

interface Props {
  accounts: AdminAccount[]
  meta: PageMeta
  search: ListSearch
  onSearch: (search: ListSearch, options?: { replace: boolean }) => void
}

export function AdminAccountsPage({ accounts, meta, search, onSearch }: Props) {
  const { t } = useTranslation()
  useLeaveEmptyPage(meta, search, onSearch)
  return (
    <div className="space-y-4">
      <h1 className="sr-only">{t('admin.accounts.title')}</h1>
      <SearchForm
        label={t('admin.accounts.search')}
        placeholder={t('admin.accounts.searchPlaceholder')}
        value={search.q}
        onSearch={(q) => onSearch({ q: q || undefined })}
      />
      <AccountsTable accounts={accounts} />
      <Pager meta={meta} onPage={(page) => onSearch({ ...search, page })} />
    </div>
  )
}

function AccountsTable({ accounts }: { accounts: AdminAccount[] }) {
  const { t } = useTranslation()
  const formatDate = useFormatDate()
  if (accounts.length === 0) {
    return <p className="py-12 text-center text-ink/60">{t('admin.accounts.none')}</p>
  }
  return (
    <Card className="overflow-x-auto p-0">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-ink/10 text-xs tracking-wide text-ink/50 uppercase">
          <tr>
            <th className="px-4 py-3 font-semibold">{t('auth.name')}</th>
            <th className="px-4 py-3 font-semibold">{t('auth.email')}</th>
            <th className="px-4 py-3 font-semibold">{t('profile.telegram')}</th>
            <th className="px-4 py-3 font-semibold">{t('admin.accounts.status')}</th>
            <th className="px-4 py-3 font-semibold">{t('admin.accounts.createdAt')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ink/10">
          {accounts.map((account) => (
            <tr key={account.id} className="hover:bg-sand/40">
              <td className="px-4 py-3 font-medium">
                <Link
                  to="/admin/accounts/$id"
                  params={{ id: account.id }}
                  className="inline-flex items-center gap-1.5 text-secondary hover:underline"
                >
                  {account.name}
                  {account.admin && (
                    <ShieldCheck
                      className="size-4 text-primary-dark"
                      aria-label={t('admin.accounts.admin')}
                    />
                  )}
                </Link>
              </td>
              <td className="px-4 py-3">{account.email}</td>
              <td className="px-4 py-3">{account.telegram ?? '—'}</td>
              <td className="px-4 py-3">{t(`admin.accounts.statuses.${account.status}`)}</td>
              <td className="px-4 py-3">{formatDate(account.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}
