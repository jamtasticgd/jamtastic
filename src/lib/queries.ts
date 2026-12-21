import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './api'
import { useIsAuthenticated } from './auth'
import type {
  Account,
  AccountInput,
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

export const teamsQuery = queryOptions({
  queryKey: ['teams'],
  queryFn: async () => (await api<{ teams: TeamSummary[] }>('/teams')).teams,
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

export function useSaveTeam(id?: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (team: TeamInput) =>
      (
        await api<{ team: TeamDetail }>(id ? `/teams/${id}` : '/teams', {
          method: id ? 'PATCH' : 'POST',
          body: { team },
        })
      ).team,
    onSuccess: (team) => {
      qc.setQueryData(['teams', team.id], team)
      void qc.invalidateQueries({ queryKey: ['teams'], exact: true })
      void qc.invalidateQueries({ queryKey: myTeamsQuery.queryKey })
    },
  })
}

export function useDeleteTeam(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => api(`/teams/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['teams'], exact: true })
      void qc.invalidateQueries({ queryKey: myTeamsQuery.queryKey })
    },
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
