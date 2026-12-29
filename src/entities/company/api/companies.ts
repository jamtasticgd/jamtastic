import { queryOptions } from '@tanstack/react-query'
import { adminKey } from '@/shared/api/admin'
import { api } from '@/shared/api/client'
import type { Company } from '../model/types'

export const companiesQuery = queryOptions({
  queryKey: [...adminKey, 'companies'],
  queryFn: async () => (await api<{ companies: Company[] }>('/admin/companies')).companies,
})
