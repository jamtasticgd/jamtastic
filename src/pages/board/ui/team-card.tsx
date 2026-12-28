import { useTranslation } from 'react-i18next'
import { Link } from '@tanstack/react-router'
import { FileText, User, UserX } from 'lucide-react'
import { SkillList } from '@/entities/skill'
import { teamRef, type TeamSummary } from '@/entities/team'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { cn, excerpt } from '@/shared/lib/utils'

const MAX_AVATARS = 6

export function TeamCard({ team }: { team: TeamSummary }) {
  const { t } = useTranslation()
  const extra = team.members_count - MAX_AVATARS
  return (
    <Card className={cn('flex h-full flex-col gap-3', team.closed && 'bg-ink/5')}>
      <h2 className="text-lg font-bold">{team.name}</h2>
      <p className="flex-1 text-sm text-ink/70">{excerpt(team.description)}</p>
      <div>
        <h3 className="mb-1.5 text-sm font-bold">{t('team.members')}</h3>
        <p
          className="flex items-center gap-1.5"
          aria-label={t('team.memberCount', { count: team.members_count })}
        >
          {Array.from({ length: Math.min(team.members_count, MAX_AVATARS) }, (_, i) => (
            <span
              key={i}
              aria-hidden
              className="flex size-8 items-center justify-center rounded-full bg-secondary/15 text-secondary"
            >
              <User className="size-4" />
            </span>
          ))}
          {extra > 0 && (
            <span aria-hidden className="text-sm font-medium text-ink/60">
              +{extra}
            </span>
          )}
        </p>
      </div>
      <div className="flex items-end justify-between gap-3">
        <div>
          {!team.closed && (
            <>
              <h3 className="mb-1.5 text-sm font-bold">{t('team.lookingFor')}</h3>
              <SkillList skills={team.skills} empty={t('team.anySkill')} />
            </>
          )}
        </div>
        <Button asChild variant={team.closed ? 'danger' : 'primary'} size="sm">
          <Link
            to="/"
            search={(prev) => ({ ...prev, jam: team.event.slug, team: team.slug })}
            mask={{ to: '/jams/$jam/teams/$team', params: teamRef(team), unmaskOnReload: true }}
            resetScroll={false}
            state={(prev) => ({ ...prev, fromBoard: true })}
            aria-label={t(team.closed ? 'board.closedOf' : 'board.detailsOf', { name: team.name })}
          >
            {team.closed ? (
              <>
                <UserX className="size-4" aria-hidden /> {t('team.closed')}
              </>
            ) : (
              <>
                <FileText className="size-4" aria-hidden /> {t('board.details')}
              </>
            )}
          </Link>
        </Button>
      </div>
    </Card>
  )
}
