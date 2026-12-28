import { Trans, useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Clock, Crown, ExternalLink, UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { JamLink, jamStatus } from '@/entities/jam'
import { SkillList } from '@/entities/skill'
import {
  ClosedBadge,
  teamPagePath,
  teamQuery,
  teamRef,
  type TeamDetail,
  type TeamRef,
  type TeamSummary,
} from '@/entities/team'
import { useJoinTeam, useRemoveMembership } from '@/features/team-membership'
import { ApiError } from '@/shared/api/client'
import { useIsAuthenticated } from '@/shared/api/session'
import { Button } from '@/shared/ui/button'
import { Dialog } from '@/shared/ui/dialog'
import { Spinner } from '@/shared/ui/spinner'

interface Props {
  openTeam: TeamRef
  /** The card's data, shown while the full team loads. */
  summary?: TeamSummary
  onClose: () => void
}

export function TeamDetailsDialog({ openTeam, summary, onClose }: Props) {
  const { t } = useTranslation()
  const { data: team, isError, error } = useQuery(teamQuery(openTeam))
  const title = team?.name ?? summary?.name ?? t('team.team')

  return (
    <Dialog open onClose={onClose} title={title}>
      {team ? (
        <TeamDetails team={team} />
      ) : isError ? (
        <p className="text-sm text-ink/70">
          {error instanceof ApiError && error.status === 404
            ? t('team.notFound')
            : t('team.loadFailed')}
        </p>
      ) : (
        <div className="flex justify-center py-10">
          <Spinner className="size-7 text-primary-dark" />
        </div>
      )}
    </Dialog>
  )
}

function TeamDetails({ team }: { team: TeamDetail }) {
  const { t } = useTranslation()
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <JamLink jam={team.event} />
        {team.closed && <ClosedBadge />}
      </div>
      <p className="whitespace-pre-line text-ink/80">{team.description}</p>
      <section>
        <h3 className="mb-2 font-bold">{t('team.members')}</h3>
        <ul className="space-y-2">
          {team.members.map((m) => (
            <li key={m.id} className="flex items-center gap-3">
              <span
                aria-hidden
                className="flex size-8 items-center justify-center rounded-full bg-sand text-sm font-bold"
              >
                {m.account.name.charAt(0).toUpperCase()}
              </span>
              <span className="font-medium">{m.account.name}</span>
              {m.kind === 'admin' && (
                <span className="inline-flex items-center gap-1 text-xs text-ink/60">
                  <Crown className="size-3.5 text-primary-dark" aria-hidden /> {t('team.owner')}
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <section>
          <h3 className="mb-2 font-bold">{t('team.lookingFor')}</h3>
          <SkillList skills={team.skills} empty={t('team.noSpecificSkill')} />
        </section>
        <TeamAction team={team} />
      </div>
    </div>
  )
}

function TeamAction({ team }: { team: TeamDetail }) {
  const { t } = useTranslation()
  const authenticated = useIsAuthenticated()
  const ref = teamRef(team)
  const join = useJoinTeam(ref)
  const remove = useRemoveMembership(ref)
  const membership = team.membership

  const run = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action()
      toast.success(success)
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : t('errors.generic'))
    }
  }

  const pageLink = (
    <Button asChild variant="outline">
      <Link to="/jams/$jam/teams/$team" params={ref}>
        <ExternalLink className="size-4" aria-hidden /> {t('team.seePage')}
      </Link>
    </Button>
  )

  if (membership?.approved) return pageLink

  if (membership) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/30 px-3 py-1 text-sm font-medium">
          <Clock className="size-4" aria-hidden /> {t('team.awaitingApproval')}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={remove.isPending}
          onClick={() => run(() => remove.mutateAsync(membership.id), t('team.requestCancelled'))}
        >
          {t('team.cancelRequest')}
        </Button>
      </div>
    )
  }

  if (jamStatus(team.event) === 'ended') {
    return <p className="text-sm text-ink/70">{t('jam.endedNoMembers')}</p>
  }

  if (team.closed) {
    return <p className="text-sm text-ink/70">{t('team.closedNoMembers')}</p>
  }

  if (!authenticated) {
    return (
      <p className="text-sm">
        <Trans
          i18nKey="team.loginToJoin"
          components={{
            login: (
              <Link
                to="/login"
                search={{ redirect: teamPagePath(ref) }}
                className="font-medium text-secondary hover:underline"
              />
            ),
          }}
        />
      </p>
    )
  }

  return (
    <Button
      disabled={join.isPending}
      onClick={() =>
        run(
          async () => {
            const m = await join.mutateAsync()
            if (!m.approved) toast.info(t('team.requestSentWait'))
          },
          team.approve_new_members ? t('team.requestSent') : t('team.joined'),
        )
      }
    >
      <UserPlus className="size-4" aria-hidden /> {t('team.join')}
    </Button>
  )
}
