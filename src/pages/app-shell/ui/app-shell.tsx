import { useTranslation } from 'react-i18next'
import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { Toaster } from 'sonner'
import { Footer } from './footer'
import { useAccountLanguage } from './language-select'
import { Navbar } from './navbar'

/** The frame around every page: navigation bar, content, footer and toasts. */
export function AppShell({ children }: { children: ReactNode }) {
  useAccountLanguage()
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
      <Footer />
      <Toaster position="top-center" richColors closeButton />
    </div>
  )
}

export function NotFound() {
  const { t } = useTranslation()
  return (
    <div className="py-20 text-center">
      <h1 className="text-3xl font-extrabold">{t('common.pageNotFound')}</h1>
      <Link to="/" className="mt-4 inline-block font-medium text-secondary hover:underline">
        {t('common.backHome')}
      </Link>
    </div>
  )
}
