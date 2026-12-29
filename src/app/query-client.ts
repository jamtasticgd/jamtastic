import { QueryClient } from '@tanstack/react-query'
import { meQuery } from '@/entities/account'
import { teamKeys } from '@/entities/team'
import { adminKey } from '@/shared/api/admin'
import { ApiError } from '@/shared/api/client'
import { getTokens, subscribeTokens } from '@/shared/api/tokens'

export function createQueryClient() {
  const client = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: (count, error) =>
          !(error instanceof ApiError && error.status < 500 && error.status > 0) && count < 2,
      },
    },
  })
  // Anything fetched with a different identity may be stale (membership, pending list, ...).
  let authenticated = getTokens() !== null
  subscribeTokens(() => {
    const now = getTokens() !== null
    if (now === authenticated) return // routine token rotation
    authenticated = now
    if (!now) {
      client.removeQueries({ queryKey: meQuery.queryKey })
      client.removeQueries({ queryKey: teamKeys.mine })
      // Admin pages hold every account's contact details: don't keep them past the session.
      client.removeQueries({ queryKey: adminKey })
    }
    void client.invalidateQueries()
  })
  return client
}
