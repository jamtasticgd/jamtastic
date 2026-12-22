import { queryOptions } from '@tanstack/react-query'
import { api } from '@/shared/api/client'
import type { MyTeam, TeamDetail, TeamSummary } from '../model/types'

export const teamKeys = {
  all: ['teams'] as const,
  byEvent: ['teams', 'event'] as const,
  mine: ['teams', 'mine'] as const,
  detail: (id: string) => ['teams', id] as const,
}

export const eventTeamsQuery = (eventId: string) =>
  queryOptions({
    queryKey: [...teamKeys.byEvent, eventId],
    queryFn: async () =>
      (await api<{ teams: TeamSummary[] }>(`/events/${encodeURIComponent(eventId)}/teams`)).teams,
  })

export const myTeamsQuery = queryOptions({
  queryKey: teamKeys.mine,
  queryFn: async () => (await api<{ teams: MyTeam[] }>('/me/teams')).teams,
})

export const teamQuery = (id: string) =>
  queryOptions({
    queryKey: teamKeys.detail(id),
    queryFn: async () => (await api<{ team: TeamDetail }>(`/teams/${encodeURIComponent(id)}`)).team,
  })
