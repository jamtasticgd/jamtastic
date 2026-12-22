import { useMutation, useQueryClient } from '@tanstack/react-query'
import { teamKeys, type Membership } from '@/entities/team'
import { api } from '@/shared/api/client'

function useMembershipMutation<V, R>(fn: (v: V) => Promise<R>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSettled: () => qc.invalidateQueries({ queryKey: teamKeys.all }),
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
