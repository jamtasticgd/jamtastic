import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { Toaster } from 'sonner'
import { Navbar } from './navbar'

/** The frame around every page: navigation bar, content and toasts. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
      <Toaster position="top-center" richColors closeButton />
    </>
  )
}

export function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-3xl font-extrabold">Página não encontrada</h1>
      <Link to="/" className="mt-4 inline-block font-medium text-secondary hover:underline">
        Voltar para o início
      </Link>
    </div>
  )
}
