import { i18n } from '@/shared/i18n'
import { useTranslation } from 'react-i18next'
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
    error: () => i18n.t('auth.validation.passwordMismatch'),
  })
type Values = z.infer<typeof schema>

export function ResetPasswordForm({ resetKey }: { resetKey?: string }) {
  const { t } = useTranslation()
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
        title={t('auth.resetPassword.invalidTitle')}
        footer={
          <Link to="/forgot-password" className="font-medium text-secondary hover:underline">
            {t('auth.resetPassword.requestNew')}
          </Link>
        }
      >
        <p className="text-sm">{t('auth.resetPassword.invalid')}</p>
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
      toast.success(t('auth.resetPassword.success'))
      await navigate({ to: '/login', replace: true })
    } catch (error) {
      const message = applyApiError(error, setError, ['password'])
      if (message) toast.error(message)
    }
  })

  return (
    <AuthCard
      title={t('auth.resetPassword.title')}
      description={t('auth.resetPassword.description')}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormField label={t('auth.newPassword')} error={errors.password}>
          <Input type="password" autoComplete="new-password" {...register('password')} />
        </FormField>
        <FormField label={t('auth.confirmNewPassword')} error={errors.confirmation}>
          <Input type="password" autoComplete="new-password" {...register('confirmation')} />
        </FormField>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Spinner className="size-4" />}
          {t('auth.resetPassword.submit')}
        </Button>
      </form>
    </AuthCard>
  )
}
