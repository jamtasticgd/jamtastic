import { useMutation, useQueryClient } from '@tanstack/react-query'
import { meQuery, type Account } from '@/entities/account'
import { api } from '@/shared/api/client'

export interface AccountInput {
  name?: string
  telegram?: string
  skills?: string[]
}

export function useUpdateMe() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (account: AccountInput) =>
      (await api<{ account: Account }>('/me', { method: 'PATCH', body: { account } })).account,
    onSuccess: (account) => qc.setQueryData(meQuery.queryKey, account),
  })
}
