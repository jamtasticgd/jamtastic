import type { Language } from '@/shared/i18n'

export interface Account {
  id: string
  name: string
  email: string
  telegram: string | null
  /** The language of the site and of the emails sent to the account. */
  language: Language
  skills: string[]
  admin: boolean
}
