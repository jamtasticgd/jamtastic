import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib/utils'

const field =
  'w-full rounded-lg border border-ink/20 bg-white px-3 text-sm placeholder:text-ink/40 focus-visible:outline-2 aria-invalid:border-red-500 disabled:opacity-60'

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return <input className={cn(field, 'h-10', className)} {...props} />
}

export function Select({ className, ...props }: ComponentProps<'select'>) {
  return <select className={cn(field, 'h-10', className)} {...props} />
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea className={cn(field, 'min-h-28 py-2', className)} {...props} />
}
