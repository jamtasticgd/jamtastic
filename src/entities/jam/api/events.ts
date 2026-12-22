import { queryOptions } from '@tanstack/react-query'
import { api } from '@/shared/api/client'
import type { JamEvent } from '../model/types'

export const eventsQuery = queryOptions({
  queryKey: ['events'],
  queryFn: async () => (await api<{ events: JamEvent[] }>('/events')).events,
})
