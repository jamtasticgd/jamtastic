/** A game jam. Every team belongs to one. */
export interface JamEvent {
  id: string
  /** Identifies the jam in addresses; made from its name and never changes. */
  slug: string
  name: string
  description: string | null
  theme: string | null
  starts_at: string
  ends_at: string
  /** The jam's page on itch.io, where people submit their games. */
  itch_io_url: string | null
  teams_count: number
}
