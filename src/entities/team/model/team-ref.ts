import type { TeamSummary } from './types'

/** What identifies a team in addresses: its jam's slug and its own. Doubles as the team page's params. */
export interface TeamRef {
  jam: string
  team: string
}

export function teamRef(team: {
  slug: string
  event: Pick<TeamSummary['event'], 'slug'>
}): TeamRef {
  return { jam: team.event.slug, team: team.slug }
}

/** The address of the team's page, for links that aren't a `<Link>`. */
export function teamPagePath({ jam, team }: TeamRef) {
  return `/jams/${encodeURIComponent(jam)}/teams/${encodeURIComponent(team)}`
}
