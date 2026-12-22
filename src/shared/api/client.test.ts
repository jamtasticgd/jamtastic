import { afterEach, describe, expect, it, vi } from 'vitest'
import { API, http, HttpResponse, server } from '@/test/server'
import { api, ApiError, setSessionLostHandler } from './client'
import { logout } from './session'
import { getTokens, setTokens } from './tokens'

afterEach(() => setSessionLostHandler(null))

describe('api client', () => {
  it('sends JSON headers and the bearer token', async () => {
    setTokens({ access_token: 'a1', refresh_token: 'r1' })
    let auth: string | null = null
    server.use(
      http.get(`${API}/me`, ({ request }) => {
        auth = request.headers.get('authorization')
        expect(request.headers.get('accept')).toBe('application/json')
        return HttpResponse.json({ ok: true })
      }),
    )
    await api('/me')
    expect(auth).toBe('Bearer a1')
  })

  it('refreshes once on 401, stores the new pair and retries', async () => {
    setTokens({ access_token: 'old', refresh_token: 'r1' })
    const refreshBodies: unknown[] = []
    server.use(
      http.get(`${API}/me`, ({ request }) =>
        request.headers.get('authorization') === 'Bearer new'
          ? HttpResponse.json({ account: { id: '1' } })
          : HttpResponse.json({ error: 'expired' }, { status: 401 }),
      ),
      http.post(`${API}/auth/jwt-refresh`, async ({ request }) => {
        refreshBodies.push(await request.json())
        expect(request.headers.get('authorization')).toBe('Bearer old')
        return HttpResponse.json({ access_token: 'new', refresh_token: 'r2' })
      }),
    )
    await expect(api('/me')).resolves.toEqual({ account: { id: '1' } })
    expect(refreshBodies).toEqual([{ refresh_token: 'r1' }])
    expect(getTokens()).toEqual({ access_token: 'new', refresh_token: 'r2' })
  })

  it('shares a single in-flight refresh between concurrent requests', async () => {
    setTokens({ access_token: 'old', refresh_token: 'r1' })
    let refreshCalls = 0
    server.use(
      http.get(`${API}/teams`, ({ request }) =>
        request.headers.get('authorization') === 'Bearer new'
          ? HttpResponse.json({ teams: [] })
          : HttpResponse.json({ error: 'expired' }, { status: 401 }),
      ),
      http.post(`${API}/auth/jwt-refresh`, async () => {
        refreshCalls += 1
        await new Promise((r) => setTimeout(r, 20))
        return HttpResponse.json({ access_token: 'new', refresh_token: 'r2' })
      }),
    )
    const results = await Promise.all([api('/teams'), api('/teams'), api('/teams')])
    expect(results).toHaveLength(3)
    expect(refreshCalls).toBe(1)
  })

  it('logs out when the refresh fails', async () => {
    setTokens({ access_token: 'old', refresh_token: 'r1' })
    const lost = vi.fn()
    setSessionLostHandler(lost)
    server.use(
      http.get(`${API}/me`, () => HttpResponse.json({ error: 'expired' }, { status: 401 })),
      http.post(`${API}/auth/jwt-refresh`, () =>
        HttpResponse.json({ error: 'invalid' }, { status: 401 }),
      ),
    )
    await expect(api('/me')).rejects.toMatchObject({ status: 401 })
    expect(getTokens()).toBeNull()
    expect(lost).toHaveBeenCalledTimes(1)
  })

  it('does not retry more than once', async () => {
    setTokens({ access_token: 'old', refresh_token: 'r1' })
    let calls = 0
    server.use(
      http.get(`${API}/me`, () => {
        calls += 1
        return HttpResponse.json({ error: 'nope' }, { status: 401 })
      }),
      http.post(`${API}/auth/jwt-refresh`, () =>
        HttpResponse.json({ access_token: 'new', refresh_token: 'r2' }),
      ),
    )
    await expect(api('/me')).rejects.toBeInstanceOf(ApiError)
    expect(calls).toBe(2)
  })

  it('does not try to refresh without a session', async () => {
    server.use(http.get(`${API}/me`, () => HttpResponse.json({ error: 'no' }, { status: 401 })))
    await expect(api('/me')).rejects.toMatchObject({ status: 401, message: 'no' })
  })

  it('maps 422 errors[] to field errors', async () => {
    server.use(
      http.post(`${API}/teams`, () =>
        HttpResponse.json(
          {
            errors: [
              { field: 'name', message: 'não pode ficar em branco' },
              { field: null, message: 'Algo geral' },
            ],
          },
          { status: 422 },
        ),
      ),
    )
    const error = (await api('/teams', { method: 'POST', body: {} }).catch((e) => e)) as ApiError
    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(422)
    expect(error.fieldErrors).toEqual({ name: 'não pode ficar em branco', base: 'Algo geral' })
  })

  it('maps Rodauth field-error onto the field', async () => {
    server.use(
      http.post(`${API}/auth/login`, () =>
        HttpResponse.json(
          { error: 'Erro ao entrar', 'field-error': ['password', 'senha inválida'] },
          { status: 401 },
        ),
      ),
    )
    const error = (await api('/auth/login', { method: 'POST', body: {}, anonymous: true }).catch(
      (e) => e,
    )) as ApiError
    expect(error.fieldErrors).toEqual({ password: 'senha inválida' })
    expect(error.message).toBe('Erro ao entrar')
  })

  it('returns null for 204', async () => {
    server.use(http.delete(`${API}/teams/1`, () => new HttpResponse(null, { status: 204 })))
    await expect(api('/teams/1', { method: 'DELETE' })).resolves.toBeNull()
  })

  it('keeps the session when the refresh fails with a 5xx', async () => {
    setTokens({ access_token: 'old', refresh_token: 'r1' })
    const lost = vi.fn()
    setSessionLostHandler(lost)
    server.use(
      http.get(`${API}/me`, () => HttpResponse.json({ error: 'expired' }, { status: 401 })),
      http.post(`${API}/auth/jwt-refresh`, () => new HttpResponse(null, { status: 503 })),
    )
    await expect(api('/me')).rejects.toMatchObject({ status: 401 })
    expect(getTokens()).toEqual({ access_token: 'old', refresh_token: 'r1' })
    expect(lost).not.toHaveBeenCalled()
  })

  it('ends the session when the refresh token was already used (400)', async () => {
    setTokens({ access_token: 'old', refresh_token: 'r1' })
    server.use(
      http.get(`${API}/me`, () => HttpResponse.json({ error: 'expired' }, { status: 401 })),
      http.post(`${API}/auth/jwt-refresh`, () =>
        HttpResponse.json({ error: 'x' }, { status: 400 }),
      ),
    )
    await expect(api('/me')).rejects.toMatchObject({ status: 401 })
    expect(getTokens()).toBeNull()
  })

  it('adopts tokens rotated by another tab instead of logging out', async () => {
    setTokens({ access_token: 'old', refresh_token: 'r1' })
    server.use(
      http.get(`${API}/me`, ({ request }) =>
        request.headers.get('authorization') === 'Bearer tabB'
          ? HttpResponse.json({ account: { id: '1' } })
          : HttpResponse.json({ error: 'expired' }, { status: 401 }),
      ),
      http.post(`${API}/auth/jwt-refresh`, () => {
        // Another tab rotated the pair while this request was in flight.
        localStorage.setItem(
          'jamtastic.tokens',
          JSON.stringify({ access_token: 'tabB', refresh_token: 'r2' }),
        )
        return HttpResponse.json({ error: 'used' }, { status: 400 })
      }),
    )
    await expect(api('/me')).resolves.toEqual({ account: { id: '1' } })
    expect(getTokens()).toEqual({ access_token: 'tabB', refresh_token: 'r2' })
  })

  it('does not refresh on a 401 with field-error (wrong current password)', async () => {
    setTokens({ access_token: 'a', refresh_token: 'r1' })
    let refreshes = 0
    server.use(
      http.post(`${API}/auth/change-password`, () =>
        HttpResponse.json(
          { error: 'x', 'field-error': ['password', 'senha inválida'] },
          { status: 401 },
        ),
      ),
      http.post(`${API}/auth/jwt-refresh`, () => {
        refreshes += 1
        return HttpResponse.json({ access_token: 'n', refresh_token: 'n' })
      }),
    )
    await expect(api('/auth/change-password', { method: 'POST', body: {} })).rejects.toMatchObject({
      fieldErrors: { password: 'senha inválida' },
    })
    expect(refreshes).toBe(0)
    expect(getTokens()).not.toBeNull()
  })

  it('logout never refreshes and always clears the local session', async () => {
    setTokens({ access_token: 'old', refresh_token: 'r1' })
    const lost = vi.fn()
    setSessionLostHandler(lost)
    let refreshes = 0
    server.use(
      http.post(`${API}/auth/logout`, () =>
        HttpResponse.json({ error: 'expired' }, { status: 401 }),
      ),
      http.post(`${API}/auth/jwt-refresh`, () => {
        refreshes += 1
        return HttpResponse.json({ access_token: 'n', refresh_token: 'n' })
      }),
    )
    await logout()
    expect(refreshes).toBe(0)
    expect(lost).not.toHaveBeenCalled()
    expect(getTokens()).toBeNull()
  })
})
