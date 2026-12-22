import { queryOptions } from '@tanstack/react-query'
import { api } from '@/shared/api/client'
import type { Jam } from '../model/types'

/** Reads a jam's name and dates from its itch.io page (admins only). Saves nothing. */
export const jamQuery = (url: string) =>
  queryOptions({
    queryKey: ['itch-io', 'jam', url],
    queryFn: async () =>
      (await api<{ jam: Jam }>(`/itch_io/jam?url=${encodeURIComponent(url)}`)).jam,
    retry: false,
    staleTime: 5 * 60_000,
  })
