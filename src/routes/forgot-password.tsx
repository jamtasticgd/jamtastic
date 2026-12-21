import { createFileRoute } from '@tanstack/react-router'
import { EmailRequestForm } from '@/components/auth/email-request-form'

export const Route = createFileRoute('/forgot-password')({
  component: () => (
    <EmailRequestForm
      title="Esqueceu sua senha?"
      description="Enviaremos um link para você criar uma nova senha."
      endpoint="/auth/reset-password-request"
      successMessage="Se o e-mail estiver cadastrado, você receberá um link para redefinir a senha."
    />
  ),
})
