import { getTokens, setTokens } from './tokens'
import type { Tokens } from './types'

const BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(/\/$/, '')

export class ApiError extends Error {
  status: number
  /** Field name -> message. Errors without a field live under `base`. */
  fieldErrors: Record<string, string>

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  body?: unknown
  /** Skip the Authorization header and the refresh dance (default false). */
  anonymous?: boolean
}

let onSessionLost: (() => void) | null = null

/** Called when the refresh token is rejected and the session is gone. */
export function setSessionLostHandler(handler: (() => void) | null) {
  onSessionLost = handler
}

function parseError(status: number, data: unknown): ApiError {
  const body = (data ?? {}) as Record<string, unknown>
  const fieldErrors: Record<string, string> = {}
  let message = typeof body.error === 'string' ? body.error : ''

  // Rails validation errors
  if (Array.isArray(body.errors)) {
    for (const e of body.errors as { field: string | null; message: string }[]) {
      if (e.field) fieldErrors[e.field] ??= e.message
      else {
        fieldErrors.base ??= e.message
        message ||= e.message
      }
    }
    message ||= Object.values(fieldErrors)[0] ?? ''
  }

  // Rodauth: "field-error": ["email", "message"]
  const fe = body['field-error']
  if (Array.isArray(fe) && typeof fe[0] === 'string') {
    fieldErrors[fe[0]] = String(fe[1] ?? message)
  }

  return new ApiError(status, message || 'Algo deu errado. Tente novamente.', fieldErrors)
}

async function send(path: string, { method = 'GET', body, anonymous }: RequestOptions) {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  }
  const access = anonymous ? undefined : getTokens()?.access_token
  if (access) headers.Authorization = `Bearer ${access}`

  let response: Response
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'Não foi possível conectar ao servidor.')
  }

  const text = response.status === 204 ? '' : await response.text()
  let data: unknown = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = null
    }
  }
  return { response, data }
}

let refreshing: Promise<boolean> | null = null

/** Single in-flight refresh shared by every request that hits a 401. */
function refreshTokens(): Promise<boolean> {
  refreshing ??= (async () => {
    const current = getTokens()
    if (!current) return false
    try {
      const { response, data } = await send('/auth/jwt-refresh', {
        method: 'POST',
        body: { refresh_token: current.refresh_token },
      })
      const next = data as Partial<Tokens> | null
      if (response.ok && next?.access_token && next.refresh_token) {
        setTokens({ access_token: next.access_token, refresh_token: next.refresh_token })
        return true
      }
    } catch {
      // network failure on refresh: treat as lost session below
    }
    setTokens(null)
    onSessionLost?.()
    return false
  })().finally(() => {
    refreshing = null
  })
  return refreshing
}

export async function api<T = unknown>(path: string, options: RequestOptions = {}): Promise<T> {
  const hadTokens = !options.anonymous && getTokens() !== null
  let { response, data } = await send(path, options)

  if (response.status === 401 && hadTokens && path !== '/auth/jwt-refresh') {
    if (await refreshTokens()) {
      ;({ response, data } = await send(path, options))
    }
  }

  if (!response.ok) throw parseError(response.status, data)
  return data as T
}
