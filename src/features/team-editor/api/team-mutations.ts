import { useMutation, useQueryClient } from '@tanstack/react-query'
import { eventsQuery } from '@/entities/jam'
import {
  eventTeamsPath,
  teamKeys,
  teamPath,
  teamRef,
  type TeamDetail,
  type TeamRef,
} from '@/entities/team'
import { api } from '@/shared/api/client'
import type { TeamInput } from '../model/types'

/** Refreshes every list a team shows up in, and the jams' team counts. */
function invalidateTeamLists(qc: ReturnType<typeof useQueryClient>) {
  void qc.invalidateQueries({ queryKey: teamKeys.byEvent })
  void qc.invalidateQueries({ queryKey: teamKeys.mine })
  void qc.invalidateQueries({ queryKey: eventsQuery.queryKey })
}

/** Creates a team in the jam `eventSlug`, or updates the team `ref`. */
export function useSaveTeam(ref?: TeamRef) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ team, eventSlug }: { team: TeamInput; eventSlug?: string }) => {
      if (!ref && !eventSlug) throw new Error('A new team needs the jam it belongs to.')
      const path = ref ? teamPath(ref) : eventTeamsPath(eventSlug ?? '')
      return (
        await api<{ team: TeamDetail }>(path, { method: ref ? 'PATCH' : 'POST', body: { team } })
      ).team
    },
    onSuccess: (team) => {
      qc.setQueryData(teamKeys.detail(teamRef(team)), team)
      invalidateTeamLists(qc)
    },
  })
}

export function useDeleteTeam(ref: TeamRef) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => api(teamPath(ref), { method: 'DELETE' }),
    onSuccess: () => invalidateTeamLists(qc),
  })
}
