import { ChevronUp } from 'lucide-react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useMe } from '@/entities/account'
import { useUpdateMe } from '@/features/profile'
import { ApiError } from '@/shared/api/client'
import { useIsAuthenticated } from '@/shared/api/session'
import { isLanguage, LANGUAGE_CODES, LANGUAGES, setLanguage, useLanguage } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'

/** Shows the site in the account's language, once it's known and whenever it changes. */
export function useAccountLanguage() {
  const { data: me } = useMe()
  const language = me?.language
  useEffect(() => {
    if (isLanguage(language)) setLanguage(language)
  }, [language])
}

/** Changes the site's language, and saves it on the account of who is logged in. A failed save undoes it. */
export function LanguageSelect() {
  const { t } = useTranslation()
  const language = useLanguage()
  const authenticated = useIsAuthenticated()
  // The account's own language is about to arrive and would replace a choice made now.
  const { isLoading } = useMe()
  const update = useUpdateMe()

  const change = async (next: string) => {
    if (!isLanguage(next) || next === language) return
    setLanguage(next)
    if (!authenticated) return
    try {
      await update.mutateAsync({ language: next })
    } catch (error) {
      setLanguage(language)
      toast.error(error instanceof ApiError ? error.message : t('errors.generic'))
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="font-normal"
          aria-label={`${t('language.label')}: ${LANGUAGES[language]}`}
        >
          {LANGUAGES[language]}
          <ChevronUp className="size-4" aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" className="min-w-40">
        <DropdownMenuRadioGroup value={language} onValueChange={(next) => void change(next)}>
          {LANGUAGE_CODES.map((code) => (
            <DropdownMenuRadioItem
              key={code}
              value={code}
              lang={code}
              disabled={isLoading || update.isPending}
            >
              {LANGUAGES[code]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
