import { useTranslation } from 'react-i18next'
import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import type { Account } from '../model/types'

/** Shows `children` to admins; everyone else sees `message`, with a link home. */
export function AdminOnly({
  me,
  message,
  children,
}: {
  /** Missing while logging out. */
  me: Account | undefined
  message: string
  children: ReactNode
}) {
  const { t } = useTranslation()
  if (me?.admin) return children
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-extrabold">{message}</h1>
      <Link to="/" className="mt-4 inline-block font-medium text-secondary hover:underline">
        {t('common.seeJamsAtHome')}
      </Link>
    </div>
  )
}
