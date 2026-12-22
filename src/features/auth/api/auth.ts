import { useMutation } from '@tanstack/react-query'
import { api } from '@/shared/api/client'
import { setTokens, type Tokens } from '@/shared/api/tokens'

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

export function useChangePassword() {
  return useMutation({
    mutationFn: (v: { password: string; new_password: string }) =>
      api('/auth/change-password', { method: 'POST', body: v }),
  })
}
