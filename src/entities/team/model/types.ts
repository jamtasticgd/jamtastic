export interface Owner {
  id: string
  name: string
}

/** The jam a team belongs to, as the API embeds it in a team. */
export interface TeamJam {
  id: string
  slug: string
  name: string
  starts_at: string
  ends_at: string
}

export interface TeamSummary {
  id: string
  /** Unique only within the team's jam: see `TeamRef`. */
  slug: string
  name: string
  description: string
  approve_new_members: boolean
  closed: boolean
  skills: string[]
  members_count: number
  owner: Owner
  event: TeamJam
  created_at: string
}

export interface Membership {
  id: string
  kind: 'admin' | 'member'
  approved: boolean
}

export interface TeamMember extends Membership {
  account: Owner
}

export interface TeamDetail extends TeamSummary {
  members: TeamMember[]
  /** Only present when the current account owns the team. */
  pending_members?: TeamMember[]
  membership: Membership | null
}

/** A team from `GET /me/teams`, with the current account's membership in it. */
export interface MyTeam extends TeamSummary {
  membership: Membership
}
