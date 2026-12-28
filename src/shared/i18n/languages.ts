/** Every language of the site, by the code the API uses too, with its name in itself. */
export const LANGUAGES = { 'pt-BR': 'Português', en: 'English', es: 'Español' } as const

export type Language = keyof typeof LANGUAGES

export const LANGUAGE_CODES = ['pt-BR', 'en', 'es'] as const satisfies readonly Language[]

export const DEFAULT_LANGUAGE: Language = 'pt-BR'

export const isLanguage = (value: unknown): value is Language =>
  typeof value === 'string' && Object.hasOwn(LANGUAGES, value)
