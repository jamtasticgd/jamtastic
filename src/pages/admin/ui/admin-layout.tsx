import { useTranslation } from 'react-i18next'
import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'

const tabs = [
  { to: '/admin/accounts', label: 'admin.accounts.title' },
  { to: '/admin/teams', label: 'admin.teams.title' },
  { to: '/admin/companies', label: 'admin.companies.title' },
  { to: '/admin/groups', label: 'admin.groups.title' },
] as const

export function AdminLayout({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <p className="text-3xl font-extrabold">{t('admin.title')}</p>
        <nav aria-label={t('admin.title')} className="flex flex-wrap gap-1 border-b border-ink/10">
          {tabs.map((tab) => (
            <Link
              key={tab.to}
              to={tab.to}
              className="-mb-px border-b-2 border-transparent px-3 py-2 text-sm font-semibold text-ink/60 hover:text-ink"
              activeProps={{ className: 'border-secondary! text-ink!' }}
            >
              {t(tab.label)}
            </Link>
          ))}
        </nav>
      </div>
      {children}
    </div>
  )
}
