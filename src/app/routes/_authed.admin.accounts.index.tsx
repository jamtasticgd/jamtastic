import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useCallback } from 'react'
import { adminAccountsQuery } from '@/entities/account'
import { AdminAccountsPage, AdminLoadError } from '@/pages/admin'
import { parseListSearch, type ListSearch } from '@/shared/api/admin'
import { PageSpinner } from '@/shared/ui/spinner'

export const Route = createFileRoute('/_authed/admin/accounts/')({
  validateSearch: parseListSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ context: { queryClient }, deps }) =>
    queryClient.ensureQueryData({ ...adminAccountsQuery(deps), revalidateIfStale: true }),
  pendingComponent: PageSpinner,
  errorComponent: ({ error }) => <AdminLoadError record="list" error={error} />,
  component: function AdminAccountsPageRoute() {
    const search = Route.useSearch()
    const navigate = Route.useNavigate()
    const { data } = useSuspenseQuery(adminAccountsQuery(search))
    const onSearch = useCallback(
      (next: ListSearch, options?: { replace: boolean }) =>
        void navigate({ search: next, ...options }),
      [navigate],
    )
    return (
      <AdminAccountsPage
        accounts={data.accounts}
        meta={data.meta}
        search={search}
        onSearch={onSearch}
      />
    )
  },
})
