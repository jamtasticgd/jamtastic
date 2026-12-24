import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { meQuery } from '@/entities/account'
import { eventsQuery } from '@/entities/jam'
import { JamsPage } from '@/pages/jams'
import { PageSpinner } from '@/shared/ui/spinner'

export const Route = createFileRoute('/_authed/jams/')({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData(meQuery),
      queryClient.ensureQueryData({ ...eventsQuery, revalidateIfStale: true }),
    ]),
  pendingComponent: PageSpinner,
  component: function JamsRoute() {
    const { data: me } = useSuspenseQuery(meQuery)
    const { data: jams } = useSuspenseQuery(eventsQuery)
    return <JamsPage me={me} jams={jams} />
  },
})
