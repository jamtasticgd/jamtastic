import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, useLocation, useNavigate, useRouter } from '@tanstack/react-router'
import { PlusCircle } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useMe } from '@/entities/account'
import { eventsQuery, JamHeader, JamPicker, jamStatus, type JamEvent } from '@/entities/jam'
import { SkillPicker } from '@/entities/skill'
import { eventTeamsQuery } from '@/entities/team'
import { Button } from '@/shared/ui/button'
import { pickJam } from '../model/pick-jam'
import { TeamCard } from './team-card'
import { TeamDetailsDialog } from './team-details-dialog'

const INTRO =
  'Nossa comunidade possui pessoas que, assim como você, estão buscando um time para colaborar.'

export function BoardPage({
  openTeamSlug,
  wantedJam,
}: {
  openTeamSlug?: string
  wantedJam?: string
}) {
  const { data: jams } = useSuspenseQuery(eventsQuery)
  // Kept here so the chosen skills survive switching jams.
  const [chosen, setChosen] = useState<string[] | null>(null)
  const jam = pickJam(jams, wantedJam)
  if (!jam) return <NoJams />
  return (
    <JamBoard
      key={jam.id}
      jam={jam}
      jams={jams}
      openTeamSlug={openTeamSlug}
      chosen={chosen}
      onChoose={setChosen}
    />
  )
}

function NoJams() {
  return (
    <section className="space-y-4 py-12 text-center">
      <h1 className="mx-auto max-w-3xl text-2xl font-semibold sm:text-3xl">{INTRO}</h1>
      <p className="text-ink/70">Ainda não há nenhuma jam. Volte em breve!</p>
    </section>
  )
}

function JamBoard({
  jam,
  jams,
  openTeamSlug,
  chosen,
  onChoose,
}: {
  jam: JamEvent
  jams: JamEvent[]
  openTeamSlug?: string
  chosen: string[] | null
  onChoose: (skills: string[]) => void
}) {
  const { data: teams } = useSuspenseQuery(eventTeamsQuery(jam.slug))
  const { data: me } = useMe()
  const navigate = useNavigate()
  const router = useRouter()
  const openedFromBoard = useLocation({ select: (l) => l.state.fromBoard === true })

  // Until the person picks skills, filter by the ones on their profile.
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
    else void navigate({ to: '/', search: { jam: jam.slug }, replace: true, resetScroll: false })
  }

  const ended = jamStatus(jam) === 'ended'
  const createButton = (
    <Button asChild>
      <Link to="/jams/$jam/teams/new" params={{ jam: jam.slug }}>
        <PlusCircle className="size-4" aria-hidden /> Crie seu time
      </Link>
    </Button>
  )
  const picker = <SkillPicker label="Eu tenho habilidades com" value={filter} onChange={onChoose} />

  return (
    <div className="space-y-8">
      <section ref={introRef} className="space-y-5 text-center">
        <h1 className="mx-auto max-w-3xl text-2xl font-semibold sm:text-3xl">{INTRO}</h1>
        <JamPicker jams={jams} selectedId={jam.id} />
        <JamHeader jam={jam} />
        {ended ? (
          <p className="text-ink/70">
            Esta jam já terminou. Veja abaixo os times que participaram.
          </p>
        ) : (
          <>
            {createButton}
            <p className="text-xl">ou encontre um</p>
          </>
        )}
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
              {!ended && createButton}
              {picker}
            </div>
          </div>
        </div>
      )}

      {visible.length === 0 ? (
        <p className="py-12 text-center text-ink/60">
          {teams.length === 0
            ? ended
              ? 'Nenhum time participou desta jam.'
              : 'Ainda não há times nesta jam. Crie o primeiro!'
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

      {openTeamSlug && (
        <TeamDetailsDialog
          openTeam={{ jam: jam.slug, team: openTeamSlug }}
          summary={teams.find((t) => t.slug === openTeamSlug)}
          onClose={closeTeam}
        />
      )}
    </div>
  )
}
