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

export const JAM_ENDED_MEMBERS_MESSAGE = 'Esta jam já terminou e não aceita novos membros.'

export const JAM_STATUS_LABEL: Record<JamStatus, string> = {
  running: 'Acontecendo agora',
  upcoming: 'Em breve',
  ended: 'Encerrada',
}

const dateFormat = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' })
const yearFormat = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

/** "20 de dez. – 23 de dez. de 2026" */
export function formatJamDates(jam: Pick<JamEvent, 'starts_at' | 'ends_at'>) {
  const start = new Date(jam.starts_at)
  const end = new Date(jam.ends_at)
  const startText =
    start.getFullYear() === end.getFullYear() ? dateFormat.format(start) : yearFormat.format(start)
  return `${startText} – ${yearFormat.format(end)}`
}
