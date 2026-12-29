import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { groupsQuery } from '@/entities/group'
import { AdminGroupsPage, AdminLoadError } from '@/pages/admin'
import { PageSpinner } from '@/shared/ui/spinner'

export const Route = createFileRoute('/_authed/admin/groups')({
  loader: ({ context: { queryClient } }) =>
    queryClient.ensureQueryData({ ...groupsQuery, revalidateIfStale: true }),
  pendingComponent: PageSpinner,
  errorComponent: ({ error }) => <AdminLoadError record="list" error={error} />,
  component: function AdminGroupsPageRoute() {
    const { data } = useSuspenseQuery(groupsQuery)
    return <AdminGroupsPage groups={data} />
  },
})
