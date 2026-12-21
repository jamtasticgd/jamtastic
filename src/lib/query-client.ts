import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './api'
import { getTokens, subscribeTokens } from './tokens'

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
      client.removeQueries({ queryKey: ['me'] })
      client.removeQueries({ queryKey: ['teams', 'mine'] })
    }
    void client.invalidateQueries()
  })
  return client
}
