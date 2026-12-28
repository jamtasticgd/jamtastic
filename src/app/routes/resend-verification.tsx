import { useTranslation } from 'react-i18next'
import { createFileRoute } from '@tanstack/react-router'
import { EmailRequestForm } from '@/features/auth'

export const Route = createFileRoute('/resend-verification')({
  validateSearch: (s: Record<string, unknown>): { email?: string } => ({
    email: typeof s.email === 'string' ? s.email : undefined,
  }),
  component: function Resend() {
    const { t } = useTranslation()
    const { email } = Route.useSearch()
    return (
      <EmailRequestForm
        defaultEmail={email}
        title={t('auth.emailRequest.resendTitle')}
        description={t('auth.emailRequest.resendDescription')}
        endpoint="/auth/verify-account-resend"
        successMessage={t('auth.emailRequest.resendSuccess')}
      />
    )
  },
})
