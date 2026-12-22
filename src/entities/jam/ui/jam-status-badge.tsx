import { JAM_STATUS_LABEL, type JamStatus } from '../model/status'
import { cn } from '@/shared/lib/utils'

const STYLE: Record<JamStatus, string> = {
  running: 'bg-green-100 text-green-800',
  upcoming: 'bg-secondary/15 text-secondary-dark',
  ended: 'bg-ink/10 text-ink/70',
}

export function JamStatusBadge({ status }: { status: JamStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold',
        STYLE[status],
      )}
    >
      {JAM_STATUS_LABEL[status]}
    </span>
  )
}
