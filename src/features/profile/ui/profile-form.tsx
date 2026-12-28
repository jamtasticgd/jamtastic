import { i18n } from '@/shared/i18n'
import { useTranslation } from 'react-i18next'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import type { Account } from '@/entities/account'
import { SkillPicker } from '@/entities/skill'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { FormField } from '@/shared/ui/form-field'
import { Input } from '@/shared/ui/input'
import { Spinner } from '@/shared/ui/spinner'
import { applyApiError } from '@/shared/lib/forms'
import { useUpdateMe } from '../api/update-me'

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: () => i18n.t('auth.validation.name') }),
  telegram: z.string().trim(),
  skills: z.array(z.string()),
})
type Values = z.infer<typeof schema>

export function ProfileForm({ account }: { account: Account }) {
  const { t } = useTranslation()
  const update = useUpdateMe()
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: account.name,
      telegram: account.telegram ?? '',
      skills: account.skills,
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      await update.mutateAsync(values)
      toast.success(t('profile.saved'))
    } catch (error) {
      const message = applyApiError(error, setError, ['name', 'telegram', 'skills'])
      if (message) toast.error(message)
    }
  })

  return (
    <Card className="space-y-5">
      <h2 className="text-lg font-bold">{t('profile.title')}</h2>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormField label={t('auth.email')}>
          <Input value={account.email} disabled readOnly />
        </FormField>
        <FormField label={t('auth.name')} error={errors.name}>
          <Input autoComplete="name" {...register('name')} />
        </FormField>
        <FormField label={t('profile.telegram')} error={errors.telegram}>
          <Input placeholder={t('auth.telegramPlaceholder')} {...register('telegram')} />
        </FormField>
        <div className="space-y-1.5">
          <p className="text-sm font-medium">{t('profile.skills')}</p>
          <Controller
            control={control}
            name="skills"
            render={({ field }) => (
              <SkillPicker
                label={t('profile.skills')}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </div>
        <Button type="submit" disabled={update.isPending}>
          {update.isPending && <Spinner className="size-4" />}
          {t('profile.save')}
        </Button>
      </form>
    </Card>
  )
}
