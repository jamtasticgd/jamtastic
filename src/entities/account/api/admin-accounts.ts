import { queryOptions } from '@tanstack/react-query'
import { adminKey, listPath, type ListSearch, type PageMeta } from '@/shared/api/admin'
import { api } from '@/shared/api/client'
import type { AdminAccount, AdminAccountDetail } from '../model/admin-types'

export const adminAccountsQuery = (search: ListSearch) =>
  queryOptions({
    queryKey: [...adminKey, 'accounts', 'list', search],
    queryFn: () =>
      api<{ accounts: AdminAccount[]; meta: PageMeta }>(listPath('/admin/accounts', search)),
  })

export const adminAccountQuery = (id: string) =>
  queryOptions({
    queryKey: [...adminKey, 'accounts', id],
    queryFn: async () =>
      (await api<{ account: AdminAccountDetail }>(`/admin/accounts/${encodeURIComponent(id)}`))
        .account,
  })
