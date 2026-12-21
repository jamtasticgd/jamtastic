import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, Link, useLocation, useNavigate, useRouter } from '@tanstack/react-router'
import { PlusCircle } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { SkillPicker } from '@/components/skills'
import { TeamCard } from '@/components/teams/team-card'
import { TeamDetailsDialog } from '@/components/teams/team-details-dialog'
import { Button } from '@/components/ui/button'
import { PageSpinner } from '@/components/ui/spinner'
import { meQuery, skillsQuery, teamsQuery, useMe } from '@/lib/queries'
import { getTokens } from '@/lib/tokens'

interface BoardSearch {
  team?: string
}

export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>): BoardSearch =>
    typeof search.team === 'string' && /^[\w-]+$/.test(search.team)
      ? { team: search.team }
      : { team: undefined },
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData({ ...teamsQuery, revalidateIfStale: true }),
      queryClient.ensureQueryData(skillsQuery),
      getTokens() ? queryClient.ensureQueryData(meQuery).catch(() => undefined) : undefined,
    ]),
  pendingComponent: PageSpinner,
  component: Board,
})

const INTRO =
  'Nossa comunidade possui pessoas que, assim como você, estão buscando um time para colaborar.'

function Board() {
  const { data: teams } = useSuspenseQuery(teamsQuery)
  const { data: me } = useMe()
  const { team: openTeamId } = Route.useSearch()
  const navigate = useNavigate()
  const router = useRouter()
  const openedFromBoard = useLocation({ select: (l) => l.state.fromBoard === true })

  // Until the person picks skills, filter by the ones on their profile.
  const [chosen, setChosen] = useState<string[] | null>(null)
  const filter = chosen ?? me?.skills ?? []

  const introRef = useRef<HTMLElement>(null)
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    const el = introRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) =>
      setCompact(entry ? !entry.isIntersecting : false),
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // A team matches when it looks for at least one of the selected skills, or for any skill.
  const visible =
    filter.length === 0
      ? teams
      : teams.filter((t) => t.skills.length === 0 || t.skills.some((code) => filter.includes(code)))

  const closeTeam = () => {
    if (openedFromBoard) router.history.back()
    else void navigate({ to: '/', search: {}, replace: true, resetScroll: false })
  }

  const createButton = (
    <Button asChild>
      <Link to="/teams/new">
        <PlusCircle className="size-4" aria-hidden /> Crie seu time
      </Link>
    </Button>
  )
  const picker = (
    <SkillPicker label="Eu tenho habilidades com" value={filter} onChange={setChosen} />
  )

  return (
    <div className="space-y-8">
      <section ref={introRef} className="space-y-5 text-center">
        <h1 className="mx-auto max-w-3xl text-2xl font-semibold sm:text-3xl">{INTRO}</h1>
        {createButton}
        <p className="text-xl">ou encontre um</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <span className="text-lg font-medium">Eu tenho habilidades com</span>
          {picker}
        </div>
      </section>

      {compact && (
        <div
          data-testid="compact-header"
          className="fixed inset-x-0 top-0 z-40 border-b border-ink/10 bg-white/95 shadow-sm backdrop-blur"
        >
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
            <p className="hidden font-medium lg:block">{INTRO}</p>
            <div className="flex flex-wrap items-center gap-3">
              {createButton}
              {picker}
            </div>
          </div>
        </div>
      )}

      {visible.length === 0 ? (
        <p className="py-12 text-center text-ink/60">
          {teams.length === 0
            ? 'Ainda não há times. Crie o primeiro!'
            : 'Nenhum time procura essas habilidades agora.'}
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((team) => (
            <li key={team.id}>
              <TeamCard team={team} />
            </li>
          ))}
        </ul>
      )}

      {openTeamId && (
        <TeamDetailsDialog
          teamId={openTeamId}
          summary={teams.find((t) => t.id === openTeamId)}
          onClose={closeTeam}
        />
      )}
    </div>
  )
}
