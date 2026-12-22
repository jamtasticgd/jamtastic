import { Loader2 } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

export function Spinner({ className }: { className?: string }) {
  return <Loader2 role="status" aria-label="Carregando" className={cn('animate-spin', className)} />
}

export function PageSpinner() {
  return (
    <div className="flex justify-center py-20">
      <Spinner className="size-8 text-primary-dark" />
    </div>
  )
}
