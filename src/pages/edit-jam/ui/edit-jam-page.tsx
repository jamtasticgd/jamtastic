import { Link, useNavigate } from '@tanstack/react-router'
import { AdminOnly, type Account } from '@/entities/account'
import type { JamEvent } from '@/entities/jam'
import { JamForm } from '@/features/jam-editor'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'

/** Changes `jam`, or says there is no such jam. Only admins can; everyone else sees why. */
export function EditJamPage({ me, jam }: { me: Account; jam?: JamEvent }) {
  const navigate = useNavigate()

  return (
    <AdminOnly me={me} message="Só administradores podem editar jams">
      {jam ? (
        <Card className="mx-auto max-w-2xl space-y-4 p-8">
          <h1 className="text-2xl font-extrabold">Editar jam</h1>
          <JamForm
            key={jam.id}
            jam={jam}
            onSaved={() => navigate({ to: '/jams' })}
            extraActions={
              <Button asChild variant="outline">
                <Link to="/jams">Cancelar</Link>
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="py-20 text-center">
          <h1 className="text-2xl font-extrabold">Jam não encontrada</h1>
          <Link to="/jams" className="mt-4 inline-block font-medium text-secondary hover:underline">
            Ver todas as jams
          </Link>
        </div>
      )}
    </AdminOnly>
  )
}
