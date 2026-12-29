import { queryOptions } from '@tanstack/react-query'
import { adminKey } from '@/shared/api/admin'
import { api } from '@/shared/api/client'
import type { Group } from '../model/types'

export const groupsQuery = queryOptions({
  queryKey: [...adminKey, 'groups'],
  queryFn: async () => (await api<{ groups: Group[] }>('/admin/groups')).groups,
})
