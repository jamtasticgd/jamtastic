import { useTranslation } from 'react-i18next'
import { Loader2 } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

export function Spinner({ className }: { className?: string }) {
  const { t } = useTranslation()
  return (
    <Loader2
      role="status"
      aria-label={t('common.loading')}
      className={cn('animate-spin', className)}
    />
  )
}

export function PageSpinner() {
  return (
    <div className="flex justify-center py-20">
      <Spinner className="size-8 text-primary-dark" />
    </div>
  )
}
