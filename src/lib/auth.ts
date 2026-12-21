import { useSyncExternalStore } from 'react'
import { api } from './api'
import { getTokens, setTokens, subscribeTokens } from './tokens'
import type { Tokens } from './types'

export function useIsAuthenticated() {
  return useSyncExternalStore(
    subscribeTokens,
    () => getTokens() !== null,
    () => false,
  )
}

export async function login(email: string, password: string) {
  const tokens = await api<Tokens>('/auth/login', {
    method: 'POST',
    body: { email, password },
    anonymous: true,
  })
  setTokens({ access_token: tokens.access_token, refresh_token: tokens.refresh_token })
}

export async function verifyAccount(key: string) {
  const tokens = await api<Tokens>('/auth/verify-account', {
    method: 'POST',
    body: { key },
    anonymous: true,
  })
  setTokens({ access_token: tokens.access_token, refresh_token: tokens.refresh_token })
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
