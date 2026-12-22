import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib/utils'

export function Card({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn('rounded-2xl border border-ink/10 bg-white p-5 shadow-sm', className)}
      {...props}
    />
  )
}
