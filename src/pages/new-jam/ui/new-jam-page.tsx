import { Link, useNavigate } from '@tanstack/react-router'
import type { Account } from '@/entities/account'
import { JamForm } from '@/features/jam-editor'
import { Card } from '@/shared/ui/card'

/** Creates a jam. Only admins can; everyone else sees why, with a link home. */
export function NewJamPage({ me }: { me: Account }) {
  const navigate = useNavigate()

  if (!me.admin) {
    return (
      <div className="py-20 text-center">
        <h1 className="text-2xl font-extrabold">Só administradores podem criar jams</h1>
        <Link to="/" className="mt-4 inline-block font-medium text-secondary hover:underline">
          Ver as jams na página inicial
        </Link>
      </div>
    )
  }

  return (
    <Card className="mx-auto max-w-2xl space-y-4 p-8">
      <h1 className="text-2xl font-extrabold">Nova jam</h1>
      <JamForm onSaved={(jam) => navigate({ to: '/', search: { jam: jam.slug } })} />
    </Card>
  )
}
