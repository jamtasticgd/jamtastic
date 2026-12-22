import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '@/shared/ui/button'
import { FormField } from '@/shared/ui/form-field'
import { Input } from '@/shared/ui/input'
import { Spinner } from '@/shared/ui/spinner'
import { api } from '@/shared/api/client'
import { applyApiError } from '@/shared/lib/forms'
import { AuthCard } from './auth-card'
import { passwordSchema } from '../model/schemas'

const schema = z
  .object({ password: passwordSchema, confirmation: z.string() })
  .refine((v) => v.password === v.confirmation, {
    path: ['confirmation'],
    message: 'As senhas não conferem',
  })
type Values = z.infer<typeof schema>

export function ResetPasswordForm({ resetKey }: { resetKey?: string }) {
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) })

  if (!resetKey) {
    return (
      <AuthCard
        title="Link inválido"
        footer={
          <Link to="/forgot-password" className="font-medium text-secondary hover:underline">
            Solicitar um novo link
          </Link>
        }
      >
        <p className="text-sm">O link de redefinição está incompleto ou expirou.</p>
      </AuthCard>
    )
  }

  const onSubmit = handleSubmit(async ({ password }) => {
    try {
      await api('/auth/reset-password', {
        method: 'POST',
        body: { key: resetKey, password },
        anonymous: true,
      })
      toast.success('Senha alterada. Entre com a nova senha.')
      await navigate({ to: '/login', replace: true })
    } catch (error) {
      const message = applyApiError(error, setError, ['password'])
      if (message) toast.error(message)
    }
  })

  return (
    <AuthCard title="Nova senha" description="Escolha uma nova senha para a sua conta.">
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormField label="Nova senha" error={errors.password}>
          <Input type="password" autoComplete="new-password" {...register('password')} />
        </FormField>
        <FormField label="Confirmar nova senha" error={errors.confirmation}>
          <Input type="password" autoComplete="new-password" {...register('confirmation')} />
        </FormField>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Spinner className="size-4" />}
          Redefinir senha
        </Button>
      </form>
    </AuthCard>
  )
}
