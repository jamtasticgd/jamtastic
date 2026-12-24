import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { meQuery } from '@/entities/account'
import { eventsQuery } from '@/entities/jam'
import { EditJamPage } from '@/pages/edit-jam'
import { PageSpinner } from '@/shared/ui/spinner'

export const Route = createFileRoute('/_authed/jams/$jam/edit')({
  // Waits for a stale list to refresh: the form copies the jam once, when it opens.
  loader: {
    staleReloadMode: 'blocking',
    handler: ({ context: { queryClient } }) =>
      Promise.all([queryClient.ensureQueryData(meQuery), queryClient.fetchQuery(eventsQuery)]),
  },
  pendingComponent: PageSpinner,
  component: function EditJamRoute() {
    const { jam: slug } = Route.useParams()
    const { data: me } = useSuspenseQuery(meQuery)
    const { data: jams } = useSuspenseQuery(eventsQuery)
    return <EditJamPage me={me} jam={jams.find((j) => j.slug === slug)} />
  },
})
