import { useMutation, useQueryClient } from '@tanstack/react-query'
import { meQuery, type Account } from '@/entities/account'
import type { Language } from '@/shared/i18n'
import { api } from '@/shared/api/client'

export interface AccountInput {
  name?: string
  telegram?: string
  skills?: string[]
  language?: Language
}

export function useUpdateMe() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (account: AccountInput) =>
      (await api<{ account: Account }>('/me', { method: 'PATCH', body: { account } })).account,
    // An older GET /me that answers after this must not bring the old values back.
    onMutate: () => qc.cancelQueries({ queryKey: meQuery.queryKey }),
    onSuccess: (account) => qc.setQueryData(meQuery.queryKey, account),
  })
}
