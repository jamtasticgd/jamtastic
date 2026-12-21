import { CalendarDays, Sparkles } from 'lucide-react'
import { JamStatusBadge } from '@/components/jams/jam-status-badge'
import { formatJamDates, jamStatus } from '@/lib/jams'
import type { JamEvent } from '@/lib/types'

export function JamHeader({ jam }: { jam: JamEvent }) {
  return (
    <section
      aria-label={`Jam ${jam.name}`}
      className="mx-auto max-w-3xl space-y-2 rounded-2xl border border-ink/10 bg-white p-5 text-center shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-center gap-3">
        <h2 className="text-2xl font-extrabold">{jam.name}</h2>
        <JamStatusBadge status={jamStatus(jam)} />
      </div>
      <p className="flex items-center justify-center gap-1.5 text-sm text-ink/70">
        <CalendarDays className="size-4" aria-hidden /> {formatJamDates(jam)}
      </p>
      {jam.theme && (
        <p className="flex items-center justify-center gap-1.5 font-semibold">
          <Sparkles className="size-4 text-primary-dark" aria-hidden /> Tema: {jam.theme}
        </p>
      )}
      {jam.description && (
        <p className="whitespace-pre-line text-sm text-ink/70">{jam.description}</p>
      )}
    </section>
  )
}
