import { Link } from '@tanstack/react-router'
import { Copy, PartyPopper } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { Input } from '@/shared/ui/input'
import { teamPagePath, teamRef, type TeamDetail } from '@/entities/team'

export function TeamCreated({ team }: { team: TeamDetail }) {
  const link = `${window.location.origin}${teamPagePath(teamRef(team))}`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      toast.success('Link copiado.')
    } catch {
      toast.error('Não foi possível copiar. Selecione o link e copie manualmente.')
    }
  }

  return (
    <Card className="mx-auto max-w-2xl space-y-6 p-10 text-center">
      <PartyPopper className="mx-auto size-16 text-primary-dark" aria-hidden />
      <div className="space-y-1">
        <h1 className="text-3xl font-extrabold text-secondary">Seu time foi criado!</h1>
        <p className="text-ink/70">{team.name} já aparece para quem procura um time.</p>
      </div>
      <div className="space-y-2 text-left">
        <label htmlFor="invite-link" className="block text-sm font-medium">
          Convide pessoas para seu time com o link
        </label>
        <div className="flex gap-2">
          <Input id="invite-link" readOnly value={link} onFocus={(e) => e.currentTarget.select()} />
          <Button type="button" variant="outline" onClick={copy}>
            <Copy className="size-4" aria-hidden /> Copiar link
          </Button>
        </div>
      </div>
      <Button asChild>
        <Link to="/jams/$jam/teams/$team" params={teamRef(team)}>
          Ok!
        </Link>
      </Button>
    </Card>
  )
}
