import { createFileRoute } from '@tanstack/react-router'
import { ResetPasswordForm } from '@/components/auth/reset-password-form'

export const Route = createFileRoute('/reset-password')({
  validateSearch: (s: Record<string, unknown>): { key?: string } => ({
    key: typeof s.key === 'string' ? s.key : undefined,
  }),
  component: function Reset() {
    const { key } = Route.useSearch()
    return <ResetPasswordForm resetKey={key} />
  },
})
