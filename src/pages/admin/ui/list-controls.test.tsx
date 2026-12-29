import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { parseListSearch } from '@/shared/api/admin'
import { Pager, SearchForm } from './list-controls'

describe('SearchForm', () => {
  it('sends the trimmed text', async () => {
    const onSearch = vi.fn()
    render(<SearchForm label="Buscar contas" placeholder="Nome" onSearch={onSearch} />)
    await userEvent.type(screen.getByRole('textbox', { name: 'Buscar contas' }), '  ana  ')
    await userEvent.click(screen.getByRole('button', { name: /Buscar/ }))
    expect(onSearch).toHaveBeenCalledWith('ana')
  })

  it('keeps what is typed while its search loads, and follows the address otherwise', async () => {
    const form = (value: string) => (
      <SearchForm label="Buscar contas" placeholder="Nome" value={value} onSearch={vi.fn()} />
    )
    const { rerender } = render(form(''))
    const input = screen.getByRole('textbox')
    await userEvent.type(input, 'an{Enter}a')
    rerender(form('an'))
    expect(input).toHaveValue('ana')
    rerender(form(''))
    expect(input).toHaveValue('')
    rerender(form('an'))
    expect(input).toHaveValue('an')
  })
})

describe('Pager', () => {
  it('moves between pages and stops at the last', async () => {
    const onPage = vi.fn()
    render(<Pager meta={{ page: 2, per_page: 50, total: 120 }} onPage={onPage} />)
    expect(screen.getByText('Página 2 de 3')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /Próxima/ }))
    expect(onPage).toHaveBeenCalledWith(3)
  })

  it('hides the buttons when everything fits in one page', () => {
    render(<Pager meta={{ page: 1, per_page: 50, total: 1 }} onPage={vi.fn()} />)
    expect(screen.getByText('1 resultado')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})

describe('parseListSearch', () => {
  it('drops empty text and invalid pages', () => {
    expect(parseListSearch({ q: '  ', page: 'abc' })).toEqual({ q: undefined, page: undefined })
    expect(parseListSearch({ q: ' ana ', page: 3 })).toEqual({ q: 'ana', page: 3 })
    expect(parseListSearch({ q: 2024 })).toEqual({ q: '2024', page: undefined })
  })
})
