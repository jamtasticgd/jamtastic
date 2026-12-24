import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import type { Account } from '../model/types'

/** Shows `children` to admins; everyone else sees `message`, with a link home. */
export function AdminOnly({
  me,
  message,
  children,
}: {
  me: Account
  message: string
  children: ReactNode
}) {
  if (me.admin) return children
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-extrabold">{message}</h1>
      <Link to="/" className="mt-4 inline-block font-medium text-secondary hover:underline">
        Ver as jams na página inicial
      </Link>
    </div>
  )
}
