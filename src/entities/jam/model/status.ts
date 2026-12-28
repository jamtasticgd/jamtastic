import type { Language } from '@/shared/i18n'
import type { JamEvent } from './types'

export type JamStatus = 'running' | 'upcoming' | 'ended'

export function jamStatus(
  jam: Pick<JamEvent, 'starts_at' | 'ends_at'>,
  now = new Date(),
): JamStatus {
  if (new Date(jam.ends_at) <= now) return 'ended'
  if (new Date(jam.starts_at) > now) return 'upcoming'
  return 'running'
}

/** "20 de dez. – 23 de dez. de 2026" in Portuguese; other languages use their own format. */
export function formatJamDates(jam: Pick<JamEvent, 'starts_at' | 'ends_at'>, language: Language) {
  const start = new Date(jam.starts_at)
  const end = new Date(jam.ends_at)
  const format = (date: Date, withYear: boolean) =>
    new Intl.DateTimeFormat(language, {
      day: 'numeric',
      month: 'short',
      year: withYear ? 'numeric' : undefined,
    }).format(date)
  const sameYear = start.getFullYear() === end.getFullYear()
  return `${format(start, !sameYear)} – ${format(end, true)}`
}
