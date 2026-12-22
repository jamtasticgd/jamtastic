/** A game jam as read from its itch.io page, before it becomes a Jamtastic jam. */
export interface Jam {
  /** The jam's own itch.io link, https://itch.io/jam/<slug>. */
  url: string
  name: string
  /** When submissions open and close. */
  starts_at: string
  ends_at: string
}
