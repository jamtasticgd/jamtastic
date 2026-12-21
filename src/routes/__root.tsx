import type { QueryClient } from '@tanstack/react-query'
import { createRootRouteWithContext, Link, Outlet } from '@tanstack/react-router'
import { Toaster } from 'sonner'
import { Navbar } from '@/components/navbar'

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  component: Root,
  notFoundComponent: () => (
    <div className="py-20 text-center">
      <h1 className="text-3xl font-extrabold">Página não encontrada</h1>
      <Link to="/" className="mt-4 inline-block font-medium text-secondary hover:underline">
        Voltar para o início
      </Link>
    </div>
  ),
})

function Root() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
      <Toaster position="top-center" richColors closeButton />
    </>
  )
}
