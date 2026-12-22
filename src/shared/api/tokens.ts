export interface Tokens {
  access_token: string
  refresh_token: string
}

const KEY = 'jamtastic.tokens'
const listeners = new Set<() => void>()
let cache: Tokens | null | undefined

function read(): Tokens | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Tokens) : null
  } catch {
    return null
  }
}

export function getTokens(): Tokens | null {
  if (cache === undefined) cache = read()
  return cache
}

export function setTokens(tokens: Tokens | null) {
  cache = tokens
  if (tokens) localStorage.setItem(KEY, JSON.stringify(tokens))
  else localStorage.removeItem(KEY)
  listeners.forEach((l) => l())
}

export function subscribeTokens(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Re-read localStorage (another tab may have rotated the tokens) and notify. */
export function reloadTokens(): Tokens | null {
  const before = JSON.stringify(cache ?? null)
  cache = read()
  if (JSON.stringify(cache) !== before) listeners.forEach((l) => l())
  return cache
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === KEY || event.key === null) reloadTokens()
  })
}

/** Drop the in-memory copy (used by tests that reset localStorage). */
export function resetTokenCache() {
  cache = undefined
  listeners.forEach((l) => l())
}
