import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { SkillPicker } from '@/components/skills'
import { TeamCard } from '@/components/teams/team-card'
import { Button } from '@/components/ui/button'
import { PageSpinner } from '@/components/ui/spinner'
import { skillsQuery, teamsQuery } from '@/lib/queries'

export const Route = createFileRoute('/')({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData({ ...teamsQuery, revalidateIfStale: true }),
      queryClient.ensureQueryData(skillsQuery),
    ]),
  pendingComponent: PageSpinner,
  component: Board,
})

function Board() {
  const { data: teams } = useSuspenseQuery(teamsQuery)
  const [filter, setFilter] = useState<string[]>([])

  // A team matches when it wants every selected skill.
  const visible = teams.filter((t) => filter.every((code) => t.skills.includes(code)))

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h1 className="text-3xl font-extrabold">Times</h1>
        <p className="text-ink/70">Encontre um time que precisa das suas habilidades.</p>
        <div className="flex flex-wrap items-center gap-3">
          <SkillPicker label="Filtrar por habilidade" value={filter} onChange={setFilter} />
          {filter.length > 0 && (
            <Button variant="ghost" size="sm" onClick={() => setFilter([])}>
              Limpar filtro
            </Button>
          )}
        </div>
      </section>
      {visible.length === 0 ? (
        <p className="py-12 text-center text-ink/60">
          {teams.length === 0
            ? 'Ainda não há times. Crie o primeiro!'
            : 'Nenhum time procura todas essas habilidades.'}
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((team) => (
            <li key={team.id} className="flex">
              <div className="flex-1 [&>div]:h-full">
                <TeamCard team={team} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
