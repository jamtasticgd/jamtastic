import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { skillsQuery } from '@/entities/skill'
import { myTeamsQuery } from '@/entities/team'
import { MyTeams } from '@/pages/my-teams'
import { PageSpinner } from '@/shared/ui/spinner'

export const Route = createFileRoute('/_authed/me_/teams')({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData({ ...myTeamsQuery, revalidateIfStale: true }),
      queryClient.ensureQueryData(skillsQuery()),
    ]),
  pendingComponent: PageSpinner,
  component: function MyTeamsPage() {
    const { data: teams } = useSuspenseQuery(myTeamsQuery)
    return <MyTeams teams={teams} />
  },
})
