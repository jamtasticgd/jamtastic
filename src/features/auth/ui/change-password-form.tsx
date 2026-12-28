import { i18n } from '@/shared/i18n'
import { useTranslation } from 'react-i18next'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { passwordSchema } from '../model/schemas'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { FormField } from '@/shared/ui/form-field'
import { Input } from '@/shared/ui/input'
import { Spinner } from '@/shared/ui/spinner'
import { applyApiError } from '@/shared/lib/forms'
import { useChangePassword } from '../api/auth'

const schema = z
  .object({
    password: z.string().min(1, { error: () => i18n.t('auth.validation.currentPassword') }),
    new_password: passwordSchema,
    confirmation: z.string(),
  })
  .refine((v) => v.new_password === v.confirmation, {
    path: ['confirmation'],
    error: () => i18n.t('auth.validation.passwordMismatch'),
  })
type Values = z.infer<typeof schema>

export function ChangePasswordForm() {
  const { t } = useTranslation()
  const change = useChangePassword()
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) })

  const onSubmit = handleSubmit(async ({ password, new_password }) => {
    try {
      await change.mutateAsync({ password, new_password })
      toast.success(t('auth.changePassword.success'))
      reset()
    } catch (error) {
      const message = applyApiError(error, setError, ['password', 'new_password'])
      if (message) toast.error(message)
    }
  })

  return (
    <Card className="space-y-5">
      <h2 className="text-lg font-bold">{t('auth.changePassword.title')}</h2>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormField label={t('auth.currentPassword')} error={errors.password}>
          <Input type="password" autoComplete="current-password" {...register('password')} />
        </FormField>
        <FormField label={t('auth.newPassword')} error={errors.new_password}>
          <Input type="password" autoComplete="new-password" {...register('new_password')} />
        </FormField>
        <FormField label={t('auth.confirmNewPassword')} error={errors.confirmation}>
          <Input type="password" autoComplete="new-password" {...register('confirmation')} />
        </FormField>
        <Button type="submit" disabled={change.isPending}>
          {change.isPending && <Spinner className="size-4" />}
          {t('auth.changePassword.title')}
        </Button>
      </form>
    </Card>
  )
}
