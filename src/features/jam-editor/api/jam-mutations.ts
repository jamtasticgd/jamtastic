import { useMutation, useQueryClient } from '@tanstack/react-query'
import { eventsQuery, type JamEvent } from '@/entities/jam'
import { api } from '@/shared/api/client'
import type { JamInput } from '../model/types'

/** Creates a jam (admins only). */
export function useCreateJam() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (event: JamInput) =>
      (await api<{ event: JamEvent }>('/events', { method: 'POST', body: { event } })).event,
    onSuccess: () => void qc.invalidateQueries({ queryKey: eventsQuery.queryKey }),
  })
}
