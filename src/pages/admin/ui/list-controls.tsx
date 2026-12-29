import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import type { ListSearch, PageMeta } from '@/shared/api/admin'

interface SearchProps {
  label: string
  placeholder: string
  value?: string
  onSearch: (q: string) => void
}

export function SearchForm({ label, placeholder, value = '', onSearch }: SearchProps) {
  const { t } = useTranslation()
  const [text, setText] = useState(value)
  // The address can change without the form (back, a tab): show the search it has now.
  const [shown, setShown] = useState(value)
  const [sent, setSent] = useState<string>()
  if (value !== shown) {
    setShown(value)
    setSent(undefined)
    if (value !== sent) setText(value) // Its own search: keep what was typed while it loaded.
  }
  return (
    <form
      role="search"
      className="flex gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        setSent(text.trim())
        onSearch(text.trim())
      }}
    >
      <Input
        aria-label={label}
        placeholder={placeholder}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="max-w-sm"
      />
      <Button type="submit" variant="outline">
        <Search className="size-4" aria-hidden /> {t('admin.search')}
      </Button>
    </form>
  )
}

interface PagerProps {
  meta: PageMeta
  onPage: (page: number) => void
}

export function Pager({ meta, onPage }: PagerProps) {
  const { t } = useTranslation()
  const pages = Math.max(1, Math.ceil(meta.total / meta.per_page))
  return (
    <div className="flex items-center justify-between gap-3 text-sm text-ink/70">
      <span>{t('admin.results', { count: meta.total })}</span>
      {pages > 1 && (
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={meta.page <= 1}
            onClick={() => onPage(meta.page - 1)}
          >
            <ChevronLeft className="size-4" aria-hidden /> {t('admin.previous')}
          </Button>
          <span>{t('admin.pageOf', { page: meta.page, pages })}</span>
          <Button
            variant="outline"
            size="sm"
            disabled={meta.page >= pages}
            onClick={() => onPage(meta.page + 1)}
          >
            {t('admin.next')} <ChevronRight className="size-4" aria-hidden />
          </Button>
        </div>
      )}
    </div>
  )
}

/** Goes back to the last page that has rows, when deleting the last row of a page leaves it empty. */
export function useLeaveEmptyPage(
  { page, total, per_page }: PageMeta,
  search: ListSearch,
  onSearch: (search: ListSearch, options?: { replace: boolean }) => void,
) {
  const lastPage = Math.ceil(total / per_page)
  useEffect(() => {
    if (lastPage > 0 && page > lastPage) {
      onSearch({ ...search, page: lastPage > 1 ? lastPage : undefined }, { replace: true })
    }
  }, [lastPage, onSearch, page, search])
}
