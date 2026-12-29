import { queryOptions } from '@tanstack/react-query'
import { adminKey, listPath, type ListSearch, type PageMeta } from '@/shared/api/admin'
import { api } from '@/shared/api/client'
import type { AdminTeam, AdminTeamDetail } from '../model/admin-types'

export const adminTeamsQuery = (search: ListSearch) =>
  queryOptions({
    queryKey: [...adminKey, 'teams', 'list', search],
    queryFn: () => api<{ teams: AdminTeam[]; meta: PageMeta }>(listPath('/admin/teams', search)),
  })

export const adminTeamQuery = (id: string) =>
  queryOptions({
    queryKey: [...adminKey, 'teams', id],
    queryFn: async () =>
      (await api<{ team: AdminTeamDetail }>(`/admin/teams/${encodeURIComponent(id)}`)).team,
  })
