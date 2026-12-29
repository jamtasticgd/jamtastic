import { ApiError } from '@/shared/api/client'
import { i18n, useLanguage } from '@/shared/i18n'

/** Formats a date and time from the API as a day, in the site's language. */
export function useFormatDate() {
  const language = useLanguage()
  return (value: string) => new Date(value).toLocaleDateString(language)
}

/** Whether the API answered that there is no such record, for example because it was just deleted. */
export function isMissing(error: unknown) {
  return error instanceof ApiError && error.status === 404
}

export function errorMessage(error: unknown) {
  return error instanceof ApiError ? error.message : i18n.t('errors.generic')
}
