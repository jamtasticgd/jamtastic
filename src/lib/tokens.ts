import type { Tokens } from './types'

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

/** Drop the in-memory copy (used by tests that reset localStorage). */
export function resetTokenCache() {
  cache = undefined
  listeners.forEach((l) => l())
}
