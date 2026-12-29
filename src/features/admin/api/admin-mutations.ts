import { useMutation, useQueryClient } from '@tanstack/react-query'
import { eventsQuery } from '@/entities/jam'
import { teamKeys } from '@/entities/team'
import { adminKey } from '@/shared/api/admin'
import { api } from '@/shared/api/client'

/**
 * A delete from the admin area. Afterwards, even if it failed because someone else deleted the record
 * first, what is on screen refreshes and every other admin page and public team is dropped, so none
 * shows what is gone (deleting an account or a membership changes teams too). The deleted record's own
 * query is left for its page to drop once it has navigated away.
 */
function useAdminDelete(path: (id: string) => string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api(path(id), { method: 'DELETE' }),
    onSettled: (_data, _error, id) => {
      const others = {
        queryKey: adminKey,
        predicate: (query: { queryKey: readonly unknown[] }) => !query.queryKey.includes(id),
      }
      qc.removeQueries({ ...others, type: 'inactive' })
      qc.removeQueries({ queryKey: teamKeys.all, type: 'inactive' })
      void qc.invalidateQueries(others)
      void qc.invalidateQueries({ queryKey: eventsQuery.queryKey })
    },
  })
}

export function useAdminDeleteAccount() {
  return useAdminDelete((id) => `/admin/accounts/${id}`)
}

export function useAdminDeleteTeam() {
  return useAdminDelete((id) => `/admin/teams/${id}`)
}

export function useAdminRemoveMembership(teamId: string) {
  return useAdminDelete((id) => `/admin/teams/${teamId}/memberships/${id}`)
}

export function useAdminDeleteCompany() {
  return useAdminDelete((id) => `/admin/companies/${id}`)
}
