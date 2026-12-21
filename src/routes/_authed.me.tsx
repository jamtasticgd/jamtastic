import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { ChangePasswordForm } from '@/components/account/change-password-form'
import { ProfileForm } from '@/components/account/profile-form'
import { PageSpinner } from '@/components/ui/spinner'
import { meQuery, skillsQuery } from '@/lib/queries'

export const Route = createFileRoute('/_authed/me')({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData({ ...meQuery, revalidateIfStale: true }),
      queryClient.ensureQueryData(skillsQuery),
    ]),
  pendingComponent: PageSpinner,
  component: function Me() {
    const { data: account } = useSuspenseQuery(meQuery)
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-3xl font-extrabold">Minha conta</h1>
        <ProfileForm account={account} />
        <ChangePasswordForm />
      </div>
    )
  },
})
