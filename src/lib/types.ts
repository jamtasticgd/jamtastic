export type SkillCode = 'art' | 'audio' | 'code' | 'game_design' | 'writing'

export interface Skill {
  code: string
  name: string
}

export interface Account {
  id: string
  name: string
  email: string
  telegram: string | null
  skills: string[]
  admin: boolean
}

export interface Owner {
  id: string
  name: string
}

/** A game jam. Every team belongs to one. */
export interface JamEvent {
  id: string
  name: string
  description: string | null
  theme: string | null
  starts_at: string
  ends_at: string
  teams_count: number
}

export interface JamRef {
  id: string
  name: string
  starts_at: string
  ends_at: string
}

export interface TeamSummary {
  id: string
  name: string
  description: string
  approve_new_members: boolean
  closed: boolean
  skills: string[]
  members_count: number
  owner: Owner
  event: JamRef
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

export interface TeamInput {
  name: string
  description: string
  approve_new_members: boolean
  closed: boolean
  skills: string[]
}

export interface Tokens {
  access_token: string
  refresh_token: string
}

export interface AccountInput {
  name?: string
  telegram?: string
  skills?: string[]
}
