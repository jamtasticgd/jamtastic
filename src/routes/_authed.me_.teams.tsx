import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { MyTeams } from '@/components/teams/my-teams'
import { PageSpinner } from '@/components/ui/spinner'
import { myTeamsQuery, skillsQuery } from '@/lib/queries'

export const Route = createFileRoute('/_authed/me_/teams')({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData({ ...myTeamsQuery, revalidateIfStale: true }),
      queryClient.ensureQueryData(skillsQuery),
    ]),
  pendingComponent: PageSpinner,
  component: function MyTeamsPage() {
    const { data: teams } = useSuspenseQuery(myTeamsQuery)
    return <MyTeams teams={teams} />
  },
})
