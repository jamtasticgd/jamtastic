import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '@/shared/ui/button'
import { FormField } from '@/shared/ui/form-field'
import { Input } from '@/shared/ui/input'
import { Spinner } from '@/shared/ui/spinner'
import { ApiError } from '@/shared/api/client'
import { applyApiError } from '@/shared/lib/forms'
import { safeRedirect } from '@/shared/lib/utils'
import { login } from '../api/auth'
import { AuthCard } from './auth-card'
import { emailSchema } from '../model/schemas'

const schema = z.object({ email: emailSchema, password: z.string().min(1, 'Informe a senha') })
type Values = z.infer<typeof schema>

export function LoginForm({ redirect }: { redirect?: string }) {
  const navigate = useNavigate()
  const [unverified, setUnverified] = useState<{ email: string; message: string } | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) })

  const onSubmit = handleSubmit(async ({ email, password }) => {
    setUnverified(null)
    try {
      await login(email, password)
      toast.success('Bem-vindo de volta!')
      await navigate({ to: safeRedirect(redirect), replace: true })
    } catch (error) {
      if (error instanceof ApiError && error.status === 403) {
        setUnverified({ email, message: error.message })
        return
      }
      const message = applyApiError(error, setError, ['email', 'password'])
      if (message) toast.error(message)
    }
  })

  return (
    <AuthCard
      title="Entrar"
      footer={
        <>
          <p>
            <Link to="/forgot-password" className="font-medium text-secondary hover:underline">
              Esqueceu sua senha?
            </Link>
          </p>
          <p>
            <Link to="/resend-verification" className="font-medium text-secondary hover:underline">
              Não recebeu instruções de confirmação?
            </Link>
          </p>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormField label="E-mail" error={errors.email}>
          <Input type="email" autoComplete="email" {...register('email')} />
        </FormField>
        <FormField label="Senha" error={errors.password}>
          <Input type="password" autoComplete="current-password" {...register('password')} />
        </FormField>
        {unverified && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {unverified.message}{' '}
            <Link
              to="/resend-verification"
              search={{ email: unverified.email }}
              className="font-medium underline"
            >
              Reenviar instruções de confirmação
            </Link>
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link to="/signup">Não tenho uma conta</Link>
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Spinner className="size-4" />}
            Entrar
          </Button>
        </div>
      </form>
    </AuthCard>
  )
}
