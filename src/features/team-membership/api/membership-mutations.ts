import { useMutation, useQueryClient } from '@tanstack/react-query'
import { teamKeys, teamPath, type Membership, type TeamRef } from '@/entities/team'
import { api } from '@/shared/api/client'

function useMembershipMutation<V, R>(fn: (v: V) => Promise<R>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSettled: () => qc.invalidateQueries({ queryKey: teamKeys.all }),
  })
}

export function useJoinTeam(ref: TeamRef) {
  return useMembershipMutation(
    async () =>
      (await api<{ membership: Membership }>(`${teamPath(ref)}/memberships`, { method: 'POST' }))
        .membership,
  )
}

export function useRemoveMembership(ref: TeamRef) {
  return useMembershipMutation((membershipId: string) =>
    api(`${teamPath(ref)}/memberships/${membershipId}`, { method: 'DELETE' }),
  )
}

export function useApproveMembership(ref: TeamRef) {
  return useMembershipMutation((membershipId: string) =>
    api(`${teamPath(ref)}/memberships/${membershipId}/approval`, { method: 'POST' }),
  )
}
