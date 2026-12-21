import { createFileRoute } from '@tanstack/react-router'
import { EmailRequestForm } from '@/components/auth/email-request-form'

export const Route = createFileRoute('/resend-verification')({
  component: () => (
    <EmailRequestForm
      title="Reenviar verificação"
      description="Informe o e-mail do cadastro e enviaremos um novo link."
      endpoint="/auth/verify-account-resend"
      submitLabel="Reenviar e-mail"
      successMessage="Se o e-mail estiver cadastrado, você receberá um novo link de verificação."
    />
  ),
})
