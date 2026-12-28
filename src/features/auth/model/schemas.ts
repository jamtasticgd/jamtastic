import { i18n } from '@/shared/i18n'
import { z } from 'zod'

export const emailSchema = z
  .string()
  .min(1, { error: () => i18n.t('auth.validation.email') })
  .pipe(z.email({ error: () => i18n.t('auth.validation.emailInvalid') }))

export const passwordSchema = z
  .string()
  .min(8, { error: () => i18n.t('auth.validation.passwordLength') })
