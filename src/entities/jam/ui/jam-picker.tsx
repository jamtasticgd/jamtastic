import { useTranslation } from 'react-i18next'
import { Link } from '@tanstack/react-router'
import { jamStatus } from '../model/status'
import type { JamEvent } from '../model/types'
import { cn } from '@/shared/lib/utils'

/** The row of jams on the home page; the selected one is marked as current. */
export function JamPicker({ jams, selectedId }: { jams: JamEvent[]; selectedId: string }) {
  const { t } = useTranslation()
  if (jams.length < 2) return null
  return (
    <nav aria-label={t('jam.picker')} className="flex flex-wrap justify-center gap-2">
      {jams.map((jam) => {
        const selected = jam.id === selectedId
        return (
          <Link
            key={jam.id}
            to="/"
            search={{ jam: jam.slug }}
            resetScroll={false}
            aria-current={selected ? 'page' : undefined}
            className={cn(
              'rounded-full border px-4 py-1.5 text-sm font-medium transition-colors',
              selected
                ? 'border-ink bg-ink text-white'
                : 'border-ink/15 bg-white hover:border-ink/40',
              !selected && jamStatus(jam) === 'ended' && 'text-ink/60',
            )}
          >
            {jam.name}
          </Link>
        )
      })}
    </nav>
  )
}
