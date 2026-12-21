import { Lock } from 'lucide-react'

export function ClosedBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-700">
      <Lock className="size-4" aria-hidden /> Fechado
    </span>
  )
}
