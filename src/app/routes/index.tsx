import { createFileRoute } from '@tanstack/react-router'
import { meQuery } from '@/entities/account'
import { eventsQuery } from '@/entities/jam'
import { skillsQuery } from '@/entities/skill'
import { eventTeamsQuery } from '@/entities/team'
import { BoardPage, pickJam } from '@/pages/board'
import { getTokens } from '@/shared/api/tokens'
import { PageSpinner } from '@/shared/ui/spinner'

interface BoardSearch {
  team?: string
  jam?: string
}

const slug = (value: unknown) =>
  typeof value === 'string' && /^[\w-]+$/.test(value) ? value : undefined

export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>): BoardSearch => ({
    team: slug(search.team),
    jam: slug(search.jam),
  }),
  loaderDeps: ({ search }) => ({ jam: search.jam }),
  loader: async ({ context: { queryClient }, deps }) => {
    const [jams] = await Promise.all([
      queryClient.ensureQueryData({ ...eventsQuery, revalidateIfStale: true }),
      queryClient.ensureQueryData(skillsQuery()),
      getTokens() ? queryClient.ensureQueryData(meQuery).catch(() => undefined) : undefined,
    ])
    const jam = pickJam(jams, deps.jam)
    if (jam)
      await queryClient.ensureQueryData({ ...eventTeamsQuery(jam.slug), revalidateIfStale: true })
  },
  pendingComponent: PageSpinner,
  component: function Board() {
    const { team, jam } = Route.useSearch()
    return <BoardPage openTeamSlug={team} wantedJam={jam} />
  },
})
