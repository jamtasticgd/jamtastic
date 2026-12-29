import { useTranslation } from 'react-i18next'
import { Link } from '@tanstack/react-router'
import { errorMessage, isMissing } from './format'

const texts = {
  list: {
    notFound: 'admin.loadFailed',
    failed: 'admin.loadFailed',
    back: 'common.backHome',
    to: '/',
  },
  account: {
    notFound: 'admin.accounts.notFound',
    failed: 'admin.accounts.loadFailed',
    back: 'admin.backToList',
    to: '/admin/accounts',
  },
  team: {
    notFound: 'team.notFound',
    failed: 'team.loadFailed',
    back: 'admin.backToList',
    to: '/admin/teams',
  },
} as const

/** Shown when a list, an account or a team can't be loaded, with a link out. */
export function AdminLoadError({ record, error }: { record: keyof typeof texts; error: unknown }) {
  const { t } = useTranslation()
  const missing = isMissing(error)
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-extrabold">
        {t(missing ? texts[record].notFound : texts[record].failed)}
      </h1>
      {!missing && <p className="mt-2 text-sm text-ink/70">{errorMessage(error)}</p>}
      <Link
        to={texts[record].to}
        className="mt-4 inline-block font-medium text-secondary hover:underline"
      >
        {t(texts[record].back)}
      </Link>
    </div>
  )
}
