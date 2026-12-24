import { queryOptions } from '@tanstack/react-query'
import { api } from '@/shared/api/client'
import type { TeamRef } from '../model/team-ref'
import type { MyTeam, TeamDetail, TeamSummary } from '../model/types'

export const teamKeys = {
  all: ['teams'] as const,
  byEvent: ['teams', 'event'] as const,
  mine: ['teams', 'mine'] as const,
  detail: ({ jam, team }: TeamRef) => ['teams', 'detail', jam, team] as const,
}

/** The API path of a jam's teams. */
export const eventTeamsPath = (eventSlug: string) =>
  `/events/${encodeURIComponent(eventSlug)}/teams`

/** The API path of a team. */
export const teamPath = ({ jam, team }: TeamRef) =>
  `${eventTeamsPath(jam)}/${encodeURIComponent(team)}`

export const eventTeamsQuery = (eventSlug: string) =>
  queryOptions({
    queryKey: [...teamKeys.byEvent, eventSlug],
    queryFn: async () => (await api<{ teams: TeamSummary[] }>(eventTeamsPath(eventSlug))).teams,
  })

export const myTeamsQuery = queryOptions({
  queryKey: teamKeys.mine,
  queryFn: async () => (await api<{ teams: MyTeam[] }>('/me/teams')).teams,
})

export const teamQuery = (ref: TeamRef) =>
  queryOptions({
    queryKey: teamKeys.detail(ref),
    queryFn: async () => (await api<{ team: TeamDetail }>(teamPath(ref))).team,
  })

/** A team by its id, only to send old `/teams/:id` links to the team's current address. */
export const teamByIdQuery = (id: string) =>
  queryOptions({
    queryKey: ['teams', 'by-id', id],
    queryFn: async () => (await api<{ team: TeamDetail }>(`/teams/${encodeURIComponent(id)}`)).team,
  })
