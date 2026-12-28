import { i18n } from '@/shared/i18n'
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { ApiError } from '@/shared/api/client'

/**
 * Maps API errors onto form fields. Returns a message for anything that
 * couldn't be attached to a field (so the caller can toast it).
 */
export function applyApiError<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly string[],
): string | null {
  if (!(error instanceof ApiError)) return i18n.t('errors.generic')
  let attached = false
  for (const [field, message] of Object.entries(error.fieldErrors)) {
    if (fields.includes(field)) {
      setError(field as Path<T>, { type: 'server', message })
      attached = true
    }
  }
  return attached ? null : error.message
}
