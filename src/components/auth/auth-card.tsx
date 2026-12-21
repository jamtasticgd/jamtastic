import type { ReactNode } from 'react'
import { Card } from '@/components/ui/card'

export function AuthCard({
  title,
  description,
  children,
  footer,
}: {
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <div className="mx-auto w-full max-w-md py-8">
      <Card className="space-y-6 p-8">
        <header className="space-y-1">
          <h1 className="text-2xl font-extrabold">{title}</h1>
          {description && <p className="text-sm text-ink/70">{description}</p>}
        </header>
        {children}
        {footer && <footer className="space-y-1 text-center text-sm text-ink/70">{footer}</footer>}
      </Card>
    </div>
  )
}
