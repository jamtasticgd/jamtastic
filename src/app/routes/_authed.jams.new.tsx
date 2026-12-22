import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { meQuery } from '@/entities/account'
import { NewJamPage } from '@/pages/new-jam'
import { PageSpinner } from '@/shared/ui/spinner'

export const Route = createFileRoute('/_authed/jams/new')({
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(meQuery),
  pendingComponent: PageSpinner,
  component: function NewJamRoute() {
    const { data: me } = useSuspenseQuery(meQuery)
    return <NewJamPage me={me} />
  },
})
