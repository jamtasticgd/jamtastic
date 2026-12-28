import { i18n } from '@/shared/i18n'
import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { toast } from 'sonner'
import { setSessionLostHandler } from '@/shared/api/client'
import { createQueryClient } from './query-client'
import { makeRouter } from './router'
import './index.css'

const queryClient = createQueryClient()
const router = makeRouter(queryClient)

setSessionLostHandler(() => {
  toast.error(i18n.t('errors.sessionExpired'))
  void router.navigate({
    to: '/login',
    search: { redirect: router.state.location.href },
  })
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
