import { createFileRoute } from '@tanstack/react-router'
import { EmailRequestForm } from '@/components/auth/email-request-form'

export const Route = createFileRoute('/resend-verification')({
  validateSearch: (s: Record<string, unknown>): { email?: string } => ({
    email: typeof s.email === 'string' ? s.email : undefined,
  }),
  component: function Resend() {
    const { email } = Route.useSearch()
    return (
      <EmailRequestForm
        defaultEmail={email}
        title="Não recebeu instruções de confirmação?"
        description="Informe o e-mail do cadastro e enviaremos um novo link."
        endpoint="/auth/verify-account-resend"
        successMessage="Se o e-mail estiver cadastrado, você receberá um novo link de verificação."
      />
    )
  },
})
