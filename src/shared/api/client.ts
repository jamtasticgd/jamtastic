import { currentLanguage, i18n, type Language } from '@/shared/i18n'
import { getTokens, reloadTokens, setTokens, type Tokens } from './tokens'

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
  /** Never refresh and retry on 401 (used by logout). */
  noRefresh?: boolean
  /** The language of the answer (default: the site's when the request is sent). */
  language?: Language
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

  return new ApiError(status, message || i18n.t('errors.generic'), fieldErrors)
}

async function send(
  path: string,
  { method = 'GET', body, anonymous, language = currentLanguage() }: RequestOptions,
) {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    // The API answers (errors, skill names) in this language.
    'X-Locale': language,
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
    throw new ApiError(0, i18n.t('errors.connection'))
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

type RefreshResult = 'ok' | 'lost' | 'failed'
let refreshing: Promise<RefreshResult> | null = null

/**
 * Single in-flight refresh shared by every request that hits a 401.
 * Only a 400/401 from jwt-refresh ends the session; network errors, 5xx and 429
 * leave the tokens alone ('failed').
 */
function refreshTokens(): Promise<RefreshResult> {
  refreshing ??= (async (): Promise<RefreshResult> => {
    const current = getTokens()
    if (!current) return 'lost'
    let response: Response
    let data: unknown
    try {
      ;({ response, data } = await send('/auth/jwt-refresh', {
        method: 'POST',
        body: { refresh_token: current.refresh_token },
      }))
    } catch {
      return 'failed'
    }
    const next = data as Partial<Tokens> | null
    if (response.ok && next?.access_token && next.refresh_token) {
      setTokens({ access_token: next.access_token, refresh_token: next.refresh_token })
      return 'ok'
    }
    if (response.status !== 400 && response.status !== 401) return 'failed'

    // Another tab may have rotated the pair already: adopt its tokens instead of logging out.
    const stored = reloadTokens()
    if (stored && stored.refresh_token !== current.refresh_token) return 'ok'

    setTokens(null)
    onSessionLost?.()
    return 'lost'
  })().finally(() => {
    refreshing = null
  })
  return refreshing
}

export async function api<T = unknown>(path: string, options: RequestOptions = {}): Promise<T> {
  const canRefresh = !options.anonymous && !options.noRefresh && getTokens() !== null
  let { response, data } = await send(path, options)

  // A 401 with `field-error` is a credentials problem (e.g. wrong current password), not an expired token.
  const hasFieldError = Boolean((data as Record<string, unknown> | null)?.['field-error'])
  if (response.status === 401 && canRefresh && !hasFieldError && path !== '/auth/jwt-refresh') {
    if ((await refreshTokens()) === 'ok') {
      ;({ response, data } = await send(path, options))
    }
  }

  if (!response.ok) throw parseError(response.status, data)
  return data as T
}
