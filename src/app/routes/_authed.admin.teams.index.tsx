import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useCallback } from 'react'
import { adminTeamsQuery } from '@/entities/team'
import { AdminTeamsPage, AdminLoadError } from '@/pages/admin'
import { parseListSearch, type ListSearch } from '@/shared/api/admin'
import { PageSpinner } from '@/shared/ui/spinner'

export const Route = createFileRoute('/_authed/admin/teams/')({
  validateSearch: parseListSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ context: { queryClient }, deps }) =>
    queryClient.ensureQueryData({ ...adminTeamsQuery(deps), revalidateIfStale: true }),
  pendingComponent: PageSpinner,
  errorComponent: ({ error }) => <AdminLoadError record="list" error={error} />,
  component: function AdminTeamsPageRoute() {
    const search = Route.useSearch()
    const navigate = Route.useNavigate()
    const { data } = useSuspenseQuery(adminTeamsQuery(search))
    const onSearch = useCallback(
      (next: ListSearch, options?: { replace: boolean }) =>
        void navigate({ search: next, ...options }),
      [navigate],
    )
    return (
      <AdminTeamsPage teams={data.teams} meta={data.meta} search={search} onSearch={onSearch} />
    )
  },
})
