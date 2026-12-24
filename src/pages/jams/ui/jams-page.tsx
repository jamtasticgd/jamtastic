import { Link } from '@tanstack/react-router'
import { CalendarDays, CalendarPlus, Pencil, Users } from 'lucide-react'
import { AdminOnly, type Account } from '@/entities/account'
import { formatJamDates, JamStatusBadge, jamStatus, type JamEvent } from '@/entities/jam'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'

/** Every jam, each with a link to edit it. Only for admins; everyone else sees why. */
export function JamsPage({ me, jams }: { me: Account; jams: JamEvent[] }) {
  return (
    <AdminOnly me={me} message="Só administradores podem gerenciar jams">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-extrabold">Jams</h1>
          <Button asChild>
            <Link to="/jams/new">
              <CalendarPlus className="size-4" aria-hidden /> Nova jam
            </Link>
          </Button>
        </div>
        {jams.length === 0 ? (
          <Card>
            <p className="text-sm text-ink/60">Nenhuma jam cadastrada ainda.</p>
          </Card>
        ) : (
          <ul className="space-y-3">
            {jams.map((jam) => (
              <li key={jam.id}>
                <JamRow jam={jam} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </AdminOnly>
  )
}

function JamRow({ jam }: { jam: JamEvent }) {
  return (
    <Card className="flex items-center justify-between gap-3">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-bold break-words">
            <Link to="/" search={{ jam: jam.slug }} className="hover:underline">
              {jam.name}
            </Link>
          </h2>
          <JamStatusBadge status={jamStatus(jam)} />
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink/70">
          <p className="flex items-center gap-1.5">
            <CalendarDays className="size-4 shrink-0" aria-hidden /> {formatJamDates(jam)}
          </p>
          <p className="flex items-center gap-1.5">
            <Users className="size-4 shrink-0" aria-hidden />
            {jam.teams_count === 1 ? '1 time' : `${jam.teams_count} times`}
          </p>
        </div>
      </div>
      <Button asChild size="sm" className="shrink-0">
        <Link to="/jams/$jam/edit" params={{ jam: jam.slug }} aria-label={`Editar ${jam.name}`}>
          <Pencil className="size-4" aria-hidden /> Editar
        </Link>
      </Button>
    </Card>
  )
}
