import { useTranslation } from 'react-i18next'
import type { Group } from '@/entities/group'
import { Card } from '@/shared/ui/card'
import { useFormatDate } from './format'

export function AdminGroupsPage({ groups }: { groups: Group[] }) {
  const { t } = useTranslation()
  return (
    <>
      <h1 className="sr-only">{t('admin.groups.title')}</h1>
      <GroupsList groups={groups} />
    </>
  )
}

function GroupsList({ groups }: { groups: Group[] }) {
  const { t } = useTranslation()
  const formatDate = useFormatDate()
  if (groups.length === 0) {
    return <p className="py-12 text-center text-ink/60">{t('admin.groups.none')}</p>
  }
  return (
    <Card className="p-0">
      <ul className="divide-y divide-ink/10">
        {groups.map((group) => (
          <li
            key={group.name}
            className="flex items-center justify-between gap-3 px-5 py-3 text-sm"
          >
            <span className="font-medium capitalize">{group.name}</span>
            <span className="text-ink/60">
              {t('team.memberCount', { count: group.member_count })} ·{' '}
              {t('admin.groups.updatedAt', { date: formatDate(group.updated_at) })}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  )
}
