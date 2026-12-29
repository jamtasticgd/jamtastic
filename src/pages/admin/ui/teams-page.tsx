import { useTranslation } from 'react-i18next'
import { Link } from '@tanstack/react-router'
import { Card } from '@/shared/ui/card'
import { ClosedBadge, type AdminTeam } from '@/entities/team'
import type { ListSearch, PageMeta } from '@/shared/api/admin'
import { useFormatDate } from './format'
import { Pager, SearchForm, useLeaveEmptyPage } from './list-controls'

interface Props {
  teams: AdminTeam[]
  meta: PageMeta
  search: ListSearch
  onSearch: (search: ListSearch, options?: { replace: boolean }) => void
}

export function AdminTeamsPage({ teams, meta, search, onSearch }: Props) {
  const { t } = useTranslation()
  useLeaveEmptyPage(meta, search, onSearch)
  return (
    <div className="space-y-4">
      <h1 className="sr-only">{t('admin.teams.title')}</h1>
      <SearchForm
        label={t('admin.teams.search')}
        placeholder={t('admin.teams.searchPlaceholder')}
        value={search.q}
        onSearch={(q) => onSearch({ q: q || undefined })}
      />
      <TeamsTable teams={teams} />
      <Pager meta={meta} onPage={(page) => onSearch({ ...search, page })} />
    </div>
  )
}

function TeamsTable({ teams }: { teams: AdminTeam[] }) {
  const { t } = useTranslation()
  const formatDate = useFormatDate()
  if (teams.length === 0) {
    return <p className="py-12 text-center text-ink/60">{t('admin.teams.none')}</p>
  }
  return (
    <Card className="overflow-x-auto p-0">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-ink/10 text-xs tracking-wide text-ink/50 uppercase">
          <tr>
            <th className="px-4 py-3 font-semibold">{t('team.team')}</th>
            <th className="px-4 py-3 font-semibold">{t('admin.teams.jam')}</th>
            <th className="px-4 py-3 font-semibold">{t('admin.teams.owner')}</th>
            <th className="px-4 py-3 font-semibold">{t('team.members')}</th>
            <th className="px-4 py-3 font-semibold">{t('admin.teams.createdAt')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ink/10">
          {teams.map((team) => (
            <tr key={team.id} className="hover:bg-sand/40">
              <td className="px-4 py-3 font-medium">
                <Link
                  to="/admin/teams/$id"
                  params={{ id: team.id }}
                  className="text-secondary hover:underline"
                >
                  {team.name}
                </Link>{' '}
                {team.closed && <ClosedBadge />}
              </td>
              <td className="px-4 py-3">{team.event.name}</td>
              <td className="px-4 py-3">
                <span className="block">{team.owner.name}</span>
                <span className="text-ink/60">{team.owner.email}</span>
              </td>
              <td className="px-4 py-3">{team.members_count}</td>
              <td className="px-4 py-3">{formatDate(team.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}
