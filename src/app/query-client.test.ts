import { describe, expect, it } from 'vitest'
import { createQueryClient } from './query-client'
import { setTokens } from '@/shared/api/tokens'

describe('query client', () => {
  it('invalidates only when the identity changes, not on token rotation', () => {
    const client = createQueryClient()
    let invalidations = 0
    const original = client.invalidateQueries.bind(client)
    client.invalidateQueries = ((...args: Parameters<typeof original>) => {
      invalidations += 1
      return original(...args)
    }) as typeof client.invalidateQueries

    setTokens({ access_token: 'a', refresh_token: 'r' }) // login
    expect(invalidations).toBe(1)
    setTokens({ access_token: 'b', refresh_token: 's' }) // refresh
    expect(invalidations).toBe(1)
    setTokens(null) // logout
    expect(invalidations).toBe(2)
  })
})
