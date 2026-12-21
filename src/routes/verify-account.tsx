import { createFileRoute } from '@tanstack/react-router'
import { VerifyAccount } from '@/components/auth/verify-account'

export const Route = createFileRoute('/verify-account')({
  validateSearch: (s: Record<string, unknown>): { key?: string } => ({
    key: typeof s.key === 'string' ? s.key : undefined,
  }),
  component: function Verify() {
    const { key } = Route.useSearch()
    return <VerifyAccount verificationKey={key} />
  },
})
