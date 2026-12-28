import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { meQuery } from '@/entities/account'
import { skillsQuery } from '@/entities/skill'
import { AccountPage } from '@/pages/account'
import { PageSpinner } from '@/shared/ui/spinner'

export const Route = createFileRoute('/_authed/me')({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData({ ...meQuery, revalidateIfStale: true }),
      queryClient.ensureQueryData(skillsQuery()),
    ]),
  pendingComponent: PageSpinner,
  component: function Me() {
    const { data: account } = useSuspenseQuery(meQuery)
    return <AccountPage account={account} />
  },
})
