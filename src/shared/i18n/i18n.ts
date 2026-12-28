import i18n from 'i18next'
import { initReactI18next, useTranslation } from 'react-i18next'
import { DEFAULT_LANGUAGE, isLanguage, type Language } from './languages'
import { en } from './locales/en'
import { es } from './locales/es'
import { ptBR, type Translation } from './locales/pt-BR'

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation'
    resources: { translation: Translation }
  }
}

const KEY = 'jamtastic.language'

function savedLanguage(): Language {
  try {
    const saved = localStorage.getItem(KEY)
    return isLanguage(saved) ? saved : DEFAULT_LANGUAGE
  } catch {
    return DEFAULT_LANGUAGE
  }
}

const showLanguage = (language: string) => {
  document.documentElement.lang = language
}

i18n.on('languageChanged', showLanguage)

void i18n.use(initReactI18next).init({
  resources: {
    'pt-BR': { translation: ptBR },
    en: { translation: en },
    es: { translation: es },
  },
  lng: savedLanguage(),
  fallbackLng: DEFAULT_LANGUAGE,
  interpolation: { escapeValue: false }, // React escapes what it renders.
})

export { i18n }

/** The language in use. Outside React; components use `useLanguage`, which re-renders them. */
export const currentLanguage = (): Language =>
  isLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE

export function useLanguage(): Language {
  const { i18n: instance } = useTranslation()
  return isLanguage(instance.language) ? instance.language : DEFAULT_LANGUAGE
}

/** Changes the site's language and remembers it in this browser. */
export function setLanguage(language: Language) {
  try {
    localStorage.setItem(KEY, language)
  } catch {
    // Without storage the choice lasts until the page is closed.
  }
  void i18n.changeLanguage(language)
}
