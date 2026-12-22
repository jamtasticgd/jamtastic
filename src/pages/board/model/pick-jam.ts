/** The jam the board shows: the one in the address, or the most relevant one. */
export function pickJam<T extends { id: string }>(jams: T[], wanted?: string) {
  return jams.find((jam) => jam.id === wanted) ?? jams[0]
}
