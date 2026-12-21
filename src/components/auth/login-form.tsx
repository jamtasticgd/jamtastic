import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { FormField } from '@/components/ui/form-field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { login } from '@/lib/auth'
import { ApiError } from '@/lib/api'
import { applyApiError } from '@/lib/forms'
import { safeRedirect } from '@/lib/utils'
import { AuthCard } from './auth-card'
import { emailSchema } from './schemas'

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
      description="Acesse sua conta para participar de times."
      footer={
        <>
          <p>
            <Link to="/forgot-password" className="font-medium text-secondary hover:underline">
              Esqueci minha senha
            </Link>
          </p>
          <p>
            Ainda não tem conta?{' '}
            <Link to="/signup" className="font-medium text-secondary hover:underline">
              Cadastre-se
            </Link>
          </p>
          <p>
            <Link to="/resend-verification" className="font-medium text-secondary hover:underline">
              Reenviar e-mail de verificação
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
              Reenviar e-mail de verificação
            </Link>
          </p>
        )}
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Spinner className="size-4" />}
          Entrar
        </Button>
      </form>
    </AuthCard>
  )
}
