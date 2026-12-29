import type { Membership, Owner, TeamSummary } from './types'

/** An account with what only admins see of it on a team. */
export interface Contact extends Owner {
  email: string
  telegram: string | null
}

/** A team as `/admin/teams` lists it. */
export interface AdminTeam extends TeamSummary {
  owner: Contact
}

export interface AdminTeamDetail extends AdminTeam {
  /** Everyone in the team, pending requests included. */
  members: (Membership & { created_at: string; account: Contact })[]
}
