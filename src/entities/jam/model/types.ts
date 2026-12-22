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
