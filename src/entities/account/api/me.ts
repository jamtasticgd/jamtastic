import { queryOptions, useQuery } from '@tanstack/react-query'
import { api } from '@/shared/api/client'
import { useIsAuthenticated } from '@/shared/api/session'
import type { Account } from '../model/types'

export const meQuery = queryOptions({
  queryKey: ['me'],
  queryFn: async () => (await api<{ account: Account }>('/me')).account,
  staleTime: 60_000,
})

export function useMe() {
  const authenticated = useIsAuthenticated()
  return useQuery({ ...meQuery, enabled: authenticated })
}
