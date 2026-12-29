import type { Account } from './types'

/** An account as `/admin/accounts` lists it. */
export interface AdminAccount extends Account {
  status: 'unverified' | 'verified' | 'closed'
  created_at: string
}

/** An account's place in a team: `kind: 'admin'` is a team it owns. */
export interface AccountMembership {
  id: string
  kind: 'admin' | 'member'
  approved: boolean
  created_at: string
  team: { id: string; name: string; event: { slug: string; name: string } }
}

export interface AdminAccountDetail extends AdminAccount {
  memberships: AccountMembership[]
}
