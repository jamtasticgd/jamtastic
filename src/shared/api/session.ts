import { useSyncExternalStore } from 'react'
import { api } from './client'
import { getTokens, setTokens, subscribeTokens } from './tokens'

export function useIsAuthenticated() {
  return useSyncExternalStore(
    subscribeTokens,
    () => getTokens() !== null,
    () => false,
  )
}

export async function logout() {
  const tokens = getTokens()
  if (!tokens) return
  try {
    await api('/auth/logout', {
      method: 'POST',
      body: { refresh_token: tokens.refresh_token },
      noRefresh: true,
    })
  } catch {
    // Best effort: the local session is dropped either way.
  } finally {
    setTokens(null)
  }
}
