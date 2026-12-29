import { createFileRoute, Outlet, useRouter } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { AdminOnly, meQuery, useMe } from '@/entities/account'
import { AdminLayout, AdminLoadError } from '@/pages/admin'
import { ApiError } from '@/shared/api/client'
import { PageSpinner } from '@/shared/ui/spinner'

// Compared by its text: code splitting gives the error component its own copy of an error class.
const ADMINS_ONLY = 'Admins only'

export const Route = createFileRoute('/_authed/admin')({
  // Stops here for everyone else, so the pages inside never ask the API for what it would refuse.
  beforeLoad: async ({ context: { queryClient } }) => {
    const me = await queryClient.ensureQueryData(meQuery)
    if (!me.admin) throw new Error(ADMINS_ONLY)
  },
  pendingComponent: PageSpinner,
  errorComponent: function AdminRouteError({ error }) {
    const { t } = useTranslation()
    const { data: me } = useMe()
    const router = useRouter()
    const adminsOnly = error instanceof Error && error.message === ADMINS_ONLY
    // The account became admin while this was open: check again.
    const nowAdmin = adminsOnly && me?.admin
    useEffect(() => {
      if (nowAdmin) void router.invalidate()
    }, [nowAdmin, router])
    if (error instanceof ApiError) return <AdminLoadError record="list" error={error} />
    if (!adminsOnly) throw error
    if (nowAdmin) return <PageSpinner />
    return (
      <AdminOnly me={me} message={t('admin.adminsOnly')}>
        {null}
      </AdminOnly>
    )
  },
  component: function AdminRoute() {
    return (
      <AdminLayout>
        <Outlet />
      </AdminLayout>
    )
  },
})
