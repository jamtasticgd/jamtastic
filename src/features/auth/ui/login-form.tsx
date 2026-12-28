import { i18n } from '@/shared/i18n'
import { useTranslation } from 'react-i18next'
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

const schema = z.object({
  email: emailSchema,
  password: z.string().min(1, { error: () => i18n.t('auth.validation.password') }),
})
type Values = z.infer<typeof schema>

export function LoginForm({ redirect }: { redirect?: string }) {
  const { t } = useTranslation()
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
      toast.success(t('auth.login.welcomeBack'))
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
      title={t('auth.login.title')}
      footer={
        <>
          <p>
            <Link to="/forgot-password" className="font-medium text-secondary hover:underline">
              {t('auth.login.forgotPassword')}
            </Link>
          </p>
          <p>
            <Link to="/resend-verification" className="font-medium text-secondary hover:underline">
              {t('auth.login.noConfirmation')}
            </Link>
          </p>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormField label={t('auth.email')} error={errors.email}>
          <Input type="email" autoComplete="email" {...register('email')} />
        </FormField>
        <FormField label={t('auth.password')} error={errors.password}>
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
              {t('auth.login.resendConfirmation')}
            </Link>
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link to="/signup">{t('auth.login.noAccount')}</Link>
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Spinner className="size-4" />}
            {t('auth.login.title')}
          </Button>
        </div>
      </form>
    </AuthCard>
  )
}
