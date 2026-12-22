import { useMutation, useQueryClient } from '@tanstack/react-query'
import { eventsQuery } from '@/entities/jam'
import { teamKeys, type TeamDetail } from '@/entities/team'
import { api } from '@/shared/api/client'
import type { TeamInput } from '../model/types'

/** Refreshes every list a team shows up in, and the jams' team counts. */
function invalidateTeamLists(qc: ReturnType<typeof useQueryClient>) {
  void qc.invalidateQueries({ queryKey: teamKeys.byEvent })
  void qc.invalidateQueries({ queryKey: teamKeys.mine })
  void qc.invalidateQueries({ queryKey: eventsQuery.queryKey })
}

/** Creates a team in `eventId`, or updates team `id`. */
export function useSaveTeam(id?: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ team, eventId }: { team: TeamInput; eventId?: string }) => {
      if (!id && !eventId) throw new Error('A new team needs the jam it belongs to.')
      const path = id ? `/teams/${id}` : `/events/${encodeURIComponent(eventId ?? '')}/teams`
      return (
        await api<{ team: TeamDetail }>(path, { method: id ? 'PATCH' : 'POST', body: { team } })
      ).team
    },
    onSuccess: (team) => {
      qc.setQueryData(teamKeys.detail(team.id), team)
      invalidateTeamLists(qc)
    },
  })
}

export function useDeleteTeam(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => api(`/teams/${id}`, { method: 'DELETE' }),
    onSuccess: () => invalidateTeamLists(qc),
  })
}
