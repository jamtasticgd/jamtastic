/** The jam the board shows: the one in the address, or the most relevant one. */
export function pickJam<T extends { slug: string }>(jams: T[], wanted?: string) {
  return jams.find((jam) => jam.slug === wanted) ?? jams[0]
}
