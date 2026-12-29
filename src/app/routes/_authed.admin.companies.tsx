import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { companiesQuery } from '@/entities/company'
import { AdminCompaniesPage, AdminLoadError } from '@/pages/admin'
import { PageSpinner } from '@/shared/ui/spinner'

export const Route = createFileRoute('/_authed/admin/companies')({
  loader: ({ context: { queryClient } }) =>
    queryClient.ensureQueryData({ ...companiesQuery, revalidateIfStale: true }),
  pendingComponent: PageSpinner,
  errorComponent: ({ error }) => <AdminLoadError record="list" error={error} />,
  component: function AdminCompaniesPageRoute() {
    const { data } = useSuspenseQuery(companiesQuery)
    return <AdminCompaniesPage companies={data} />
  },
})
