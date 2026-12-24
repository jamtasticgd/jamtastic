import { useMutation, useQueryClient } from '@tanstack/react-query'
import { eventsQuery, type JamEvent } from '@/entities/jam'
import { teamKeys } from '@/entities/team'
import { api } from '@/shared/api/client'
import type { JamInput } from '../model/types'

/** Creates a jam, or updates the given fields of the one with `slug` (admins only). */
export function useSaveJam(slug?: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (event: Partial<JamInput>) =>
      (
        await api<{ event: JamEvent }>(slug ? `/events/${encodeURIComponent(slug)}` : '/events', {
          method: slug ? 'PATCH' : 'POST',
          body: { event },
        })
      ).event,
    onSuccess: (saved) => {
      qc.setQueryData(eventsQuery.queryKey, (jams) =>
        jams?.map((jam) => (jam.id === saved.id ? saved : jam)),
      )
      void qc.invalidateQueries({ queryKey: eventsQuery.queryKey })
      // Teams carry their jam's name and dates.
      if (slug) void qc.invalidateQueries({ queryKey: teamKeys.all })
    },
  })
}
