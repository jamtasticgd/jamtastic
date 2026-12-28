import { useTranslation } from 'react-i18next'
import { createFileRoute } from '@tanstack/react-router'
import { EmailRequestForm } from '@/features/auth'

export const Route = createFileRoute('/forgot-password')({
  component: function ForgotPassword() {
    const { t } = useTranslation()
    return (
      <EmailRequestForm
        title={t('auth.emailRequest.forgotTitle')}
        description={t('auth.emailRequest.forgotDescription')}
        endpoint="/auth/reset-password-request"
        successMessage={t('auth.emailRequest.forgotSuccess')}
      />
    )
  },
})
