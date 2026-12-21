import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './api'
import { useIsAuthenticated } from './auth'
import type {
  Account,
  AccountInput,
  JamEvent,
  Membership,
  MyTeam,
  Skill,
  TeamDetail,
  TeamInput,
  TeamSummary,
} from './types'

export const skillsQuery = queryOptions({
  queryKey: ['skills'],
  queryFn: async () => (await api<{ skills: Skill[] }>('/skills')).skills,
  staleTime: Infinity,
})

export const eventsQuery = queryOptions({
  queryKey: ['events'],
  queryFn: async () => (await api<{ events: JamEvent[] }>('/events')).events,
})

export const eventTeamsQuery = (eventId: string) =>
  queryOptions({
    queryKey: ['teams', 'event', eventId],
    queryFn: async () =>
      (await api<{ teams: TeamSummary[] }>(`/events/${encodeURIComponent(eventId)}/teams`)).teams,
  })

export const myTeamsQuery = queryOptions({
  queryKey: ['teams', 'mine'],
  queryFn: async () => (await api<{ teams: MyTeam[] }>('/me/teams')).teams,
})

export const teamQuery = (id: string) =>
  queryOptions({
    queryKey: ['teams', id],
    queryFn: async () => (await api<{ team: TeamDetail }>(`/teams/${encodeURIComponent(id)}`)).team,
  })

export const meQuery = queryOptions({
  queryKey: ['me'],
  queryFn: async () => (await api<{ account: Account }>('/me')).account,
  staleTime: 60_000,
})

export function useSkills() {
  return useQuery(skillsQuery)
}

export function useMe() {
  const authenticated = useIsAuthenticated()
  return useQuery({ ...meQuery, enabled: authenticated })
}

export function useUpdateMe() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (account: AccountInput) =>
      (await api<{ account: Account }>('/me', { method: 'PATCH', body: { account } })).account,
    onSuccess: (account) => qc.setQueryData(meQuery.queryKey, account),
  })
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (v: { password: string; new_password: string }) =>
      api('/auth/change-password', { method: 'POST', body: v }),
  })
}

/** Refreshes every list a team shows up in, and the jams' team counts. */
function invalidateTeamLists(qc: ReturnType<typeof useQueryClient>) {
  void qc.invalidateQueries({ queryKey: ['teams', 'event'] })
  void qc.invalidateQueries({ queryKey: myTeamsQuery.queryKey })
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
      qc.setQueryData(['teams', team.id], team)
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

function useMembershipMutation<V, R>(fn: (v: V) => Promise<R>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSettled: () => qc.invalidateQueries({ queryKey: ['teams'] }),
  })
}

export function useJoinTeam(teamId: string) {
  return useMembershipMutation(
    async () =>
      (await api<{ membership: Membership }>(`/teams/${teamId}/memberships`, { method: 'POST' }))
        .membership,
  )
}

export function useRemoveMembership(teamId: string) {
  return useMembershipMutation((membershipId: string) =>
    api(`/teams/${teamId}/memberships/${membershipId}`, { method: 'DELETE' }),
  )
}

export function useApproveMembership(teamId: string) {
  return useMembershipMutation((membershipId: string) =>
    api(`/teams/${teamId}/memberships/${membershipId}/approval`, { method: 'POST' }),
  )
}
