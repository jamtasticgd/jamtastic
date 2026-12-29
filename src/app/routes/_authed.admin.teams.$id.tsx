import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { adminTeamQuery } from '@/entities/team'
import { AdminTeamPage, AdminLoadError } from '@/pages/admin'
import { ApiError } from '@/shared/api/client'
import { PageSpinner } from '@/shared/ui/spinner'

export const Route = createFileRoute('/_authed/admin/teams/$id')({
  loader: ({ context: { queryClient }, params: { id } }) =>
    queryClient.ensureQueryData({ ...adminTeamQuery(id), revalidateIfStale: true }),
  pendingComponent: PageSpinner,
  errorComponent: ({ error }) => <AdminLoadError record="team" error={error} />,
  component: function AdminTeamPageRoute() {
    const { id } = Route.useParams()
    const { data, error } = useSuspenseQuery(adminTeamQuery(id))
    // A refresh that finds the team gone keeps the old data: say it's gone instead.
    if (error instanceof ApiError && error.status === 404) throw error
    return <AdminTeamPage team={data} />
  },
})
