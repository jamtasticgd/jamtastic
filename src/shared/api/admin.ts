/** Every query of the admin area starts with this key, so they can be refreshed or dropped together. */
export const adminKey = ['admin'] as const

/** What the paginated lists of `/admin/*` answer besides the records. */
export interface PageMeta {
  page: number
  per_page: number
  total: number
}

/** The part of a list's address that says what it shows. */
export interface ListSearch {
  q?: string
  page?: number
}

/** Reads `q` and `page` from the URL, dropping empty or invalid values. */
export function parseListSearch(search: Record<string, unknown>): ListSearch {
  // The router reads `?q=2024` as a number.
  const text = typeof search.q === 'string' || typeof search.q === 'number' ? `${search.q}` : ''
  const page = Number(search.page)
  return {
    q: text.trim() || undefined,
    page: Number.isInteger(page) && page > 1 ? page : undefined,
  }
}

export function listPath(path: string, { q, page }: ListSearch) {
  const params = new URLSearchParams()
  if (q) params.set('q', q)
  if (page) params.set('page', String(page))
  const query = params.toString()
  return query ? `${path}?${query}` : path
}
