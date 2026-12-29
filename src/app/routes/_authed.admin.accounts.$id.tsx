import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { adminAccountQuery } from '@/entities/account'
import { AdminAccountPage, AdminLoadError } from '@/pages/admin'
import { ApiError } from '@/shared/api/client'
import { PageSpinner } from '@/shared/ui/spinner'

export const Route = createFileRoute('/_authed/admin/accounts/$id')({
  loader: ({ context: { queryClient }, params: { id } }) =>
    queryClient.ensureQueryData({ ...adminAccountQuery(id), revalidateIfStale: true }),
  pendingComponent: PageSpinner,
  errorComponent: ({ error }) => <AdminLoadError record="account" error={error} />,
  component: function AdminAccountPageRoute() {
    const { id } = Route.useParams()
    const { data, error } = useSuspenseQuery(adminAccountQuery(id))
    // A refresh that finds the account gone keeps the old data: say it's gone instead.
    if (error instanceof ApiError && error.status === 404) throw error
    return <AdminAccountPage account={data} />
  },
})
