import { i18n } from '@/shared/i18n'
import { Trans, useTranslation } from 'react-i18next'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { Check, MailCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { SkillPicker } from '@/entities/skill'
import { Button } from '@/shared/ui/button'
import { FormField } from '@/shared/ui/form-field'
import { Input, Select } from '@/shared/ui/input'
import { LANGUAGE_CODES, LANGUAGES, useLanguage } from '@/shared/i18n'
import { Spinner } from '@/shared/ui/spinner'
import { api } from '@/shared/api/client'
import { applyApiError } from '@/shared/lib/forms'
import { AuthCard } from './auth-card'
import { emailSchema, passwordSchema } from '../model/schemas'

const schema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, { error: () => i18n.t('auth.validation.name') }),
    email: emailSchema,
    password: passwordSchema,
    confirmation: z.string(),
    telegram: z.string().trim().optional(),
    skills: z.array(z.string()),
    language: z.enum(LANGUAGE_CODES),
  })
  .refine((v) => v.password === v.confirmation, {
    path: ['confirmation'],
    error: () => i18n.t('auth.validation.passwordMismatch'),
  })
type Values = z.infer<typeof schema>

export function SignupForm() {
  const { t } = useTranslation()
  const siteLanguage = useLanguage()
  const [pickedLanguage, setPickedLanguage] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmation: '',
      telegram: '',
      skills: [],
      language: siteLanguage,
    },
  })

  // Follows the site's language until the person picks another one here.
  useEffect(() => {
    if (!pickedLanguage) setValue('language', siteLanguage)
  }, [siteLanguage, pickedLanguage, setValue])

  const onSubmit = handleSubmit(async ({ name, email, password, telegram, skills, language }) => {
    try {
      await api('/auth/create-account', {
        method: 'POST',
        anonymous: true,
        body: { name, email, password, telegram: telegram || undefined, skills, language },
      })
      setSentTo(email)
    } catch (error) {
      const message = applyApiError(error, setError, [
        'name',
        'email',
        'password',
        'telegram',
        'skills',
        'language',
      ])
      if (message) toast.error(message)
    }
  })

  if (sentTo) {
    return (
      <AuthCard
        title={t('auth.signup.sentTitle')}
        footer={
          <Link to="/resend-verification" className="font-medium text-secondary hover:underline">
            {t('auth.login.noConfirmation')}
          </Link>
        }
      >
        <div className="flex gap-3 text-sm">
          <MailCheck className="size-6 shrink-0 text-secondary" aria-hidden />
          <p>
            <Trans
              i18nKey="auth.signup.sent"
              values={{ email: sentTo }}
              components={{ strong: <strong /> }}
            />
          </p>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title={t('auth.signup.title')}
      footer={
        <p>
          <Trans
            i18nKey="auth.signup.haveAccount"
            components={{
              login: <Link to="/login" className="font-medium text-secondary hover:underline" />,
            }}
          />
        </p>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormField label={t('auth.name')} error={errors.name}>
          <Input autoComplete="name" {...register('name')} />
        </FormField>
        <FormField label={t('auth.email')} error={errors.email}>
          <Input type="email" autoComplete="email" {...register('email')} />
        </FormField>
        <FormField label={t('auth.telegram')} error={errors.telegram}>
          <Input placeholder={t('auth.telegramPlaceholder')} {...register('telegram')} />
        </FormField>
        <FormField
          label={t('auth.password')}
          error={errors.password}
          hint={t('auth.signup.passwordHint')}
        >
          <Input type="password" autoComplete="new-password" {...register('password')} />
        </FormField>
        <FormField label={t('auth.signup.confirmPassword')} error={errors.confirmation}>
          <Input type="password" autoComplete="new-password" {...register('confirmation')} />
        </FormField>
        <FormField
          label={t('language.label')}
          error={errors.language}
          hint={t('language.signupHint')}
        >
          <Select {...register('language', { onChange: () => setPickedLanguage(true) })}>
            {LANGUAGE_CODES.map((code) => (
              <option key={code} value={code} lang={code}>
                {LANGUAGES[code]}
              </option>
            ))}
          </Select>
        </FormField>
        <div className="space-y-1.5">
          <p className="text-sm font-medium">{t('auth.signup.skills')}</p>
          <Controller
            control={control}
            name="skills"
            render={({ field }) => (
              <SkillPicker
                label={t('auth.signup.skills')}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </div>
        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <Spinner className="size-4" />
            ) : (
              <Check className="size-4" aria-hidden />
            )}
            {t('auth.signup.submit')}
          </Button>
        </div>
      </form>
    </AuthCard>
  )
}
