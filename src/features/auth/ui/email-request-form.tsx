import { useTranslation } from 'react-i18next'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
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
import { emailSchema } from '../model/schemas'

const schema = z.object({ email: emailSchema })
type Values = z.infer<typeof schema>

interface Props {
  title: string
  description: string
  endpoint: string
  successMessage: string
  defaultEmail?: string
}

/** The sketch has one screen (e-mail + "Reenviar instruções de uso") reached from both links; the endpoint and title come from the route. */
export function EmailRequestForm({
  title,
  description,
  endpoint,
  successMessage,
  defaultEmail,
}: Props) {
  const { t } = useTranslation()
  const [done, setDone] = useState(false)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: defaultEmail ?? '' },
  })

  const onSubmit = handleSubmit(async ({ email }) => {
    try {
      await api(endpoint, { method: 'POST', body: { email }, anonymous: true })
      setDone(true)
    } catch (error) {
      const message = applyApiError(error, setError, ['email'])
      if (message) toast.error(message)
    }
  })

  return (
    <AuthCard
      title={title}
      description={done ? undefined : description}
      footer={
        <Link to="/login" className="font-medium text-secondary hover:underline">
          {t('auth.emailRequest.backToLogin')}
        </Link>
      }
    >
      {done ? (
        <p role="status" className="text-sm">
          {successMessage}
        </p>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <FormField label={t('auth.email')} error={errors.email}>
            <Input type="email" autoComplete="email" {...register('email')} />
          </FormField>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Spinner className="size-4" />}
            {t('auth.emailRequest.submit')}
          </Button>
        </form>
      )}
    </AuthCard>
  )
}
