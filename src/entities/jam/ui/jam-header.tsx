import { useTranslation } from 'react-i18next'
import { CalendarDays, ExternalLink, Sparkles } from 'lucide-react'
import { useLanguage } from '@/shared/i18n'
import { JamStatusBadge } from './jam-status-badge'
import { formatJamDates, jamStatus } from '../model/status'
import type { JamEvent } from '../model/types'

export function JamHeader({ jam }: { jam: JamEvent }) {
  const { t } = useTranslation()
  const language = useLanguage()
  return (
    <section
      aria-label={t('jam.region', { name: jam.name })}
      className="mx-auto max-w-3xl space-y-2 rounded-2xl border border-ink/10 bg-white p-5 text-center shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-center gap-3">
        <h2 className="text-2xl font-extrabold">{jam.name}</h2>
        <JamStatusBadge status={jamStatus(jam)} />
      </div>
      <p className="flex items-center justify-center gap-1.5 text-sm text-ink/70">
        <CalendarDays className="size-4" aria-hidden /> {formatJamDates(jam, language)}
      </p>
      {jam.theme && (
        <p className="flex items-center justify-center gap-1.5 font-semibold">
          <Sparkles className="size-4 text-primary-dark" aria-hidden />{' '}
          {t('jam.theme', { theme: jam.theme })}
        </p>
      )}
      {jam.description && (
        <p className="whitespace-pre-line text-sm text-ink/70">{jam.description}</p>
      )}
      {jam.itch_io_url && (
        <a
          href={jam.itch_io_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-secondary hover:underline"
        >
          {t('jam.seeOnItchIO')} <ExternalLink className="size-4" aria-hidden />
        </a>
      )}
    </section>
  )
}
