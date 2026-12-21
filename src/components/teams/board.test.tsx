import { QueryClientProvider } from '@tanstack/react-query'
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { createQueryClient } from '@/lib/query-client'
import type { TeamDetail, TeamSummary } from '@/lib/types'
import { routeTree } from '@/routeTree.gen'
import { API, http, HttpResponse, server } from '@/test/server'

const ana = { id: 'acc-1', name: 'Ana' }

function summary(overrides: Partial<TeamSummary> = {}): TeamSummary {
  return {
    id: 't-1',
    name: 'Pixel Pirates',
    description: 'Um time de piratas.',
    approve_new_members: true,
    closed: false,
    skills: ['art'],
    members_count: 2,
    owner: ana,
    created_at: '2026-12-21T12:00:00Z',
    ...overrides,
  }
}

const teams = [
  summary(),
  summary({ id: 't-2', name: 'Bardos do Byte', skills: ['code'] }),
  summary({ id: 't-3', name: 'Café com Bugs', skills: ['art'], closed: true }),
  summary({ id: 't-4', name: 'Tropa Livre', skills: [] }),
]

const detail: TeamDetail = {
  ...summary(),
  members: [
    { id: 'm-1', kind: 'admin', approved: true, account: ana },
    { id: 'm-2', kind: 'member', approved: true, account: { id: 'acc-2', name: 'Bia' } },
  ],
  membership: null,
}

function renderApp(path: string) {
  const history = createMemoryHistory({ initialEntries: [path] })
  const queryClient = createQueryClient()
  const router = createRouter({ routeTree, context: { queryClient }, history })
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return { router, history }
}

describe('Home board', () => {
  beforeEach(() => {
    server.use(
      http.get(`${API}/teams`, () => HttpResponse.json({ teams })),
      http.get(`${API}/teams/t-1`, () => HttpResponse.json({ team: detail })),
    )
  })

  it('shows the intro, the create button and every team, with closed ones marked', async () => {
    renderApp('/')

    expect(await screen.findByRole('link', { name: /Crie seu time/ })).toHaveAttribute(
      'href',
      '/teams/new',
    )
    expect(screen.getByText(/Nossa comunidade possui pessoas/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Detalhes: Pixel Pirates' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Fechado: Café com Bugs' })).toBeInTheDocument()
  })

  it('filters by any of the chosen skills', async () => {
    const user = userEvent.setup()
    renderApp('/')

    const filter = await screen.findByRole('group', { name: 'Eu tenho habilidades com' })
    await user.click(within(filter).getByRole('button', { name: /Programação/ }))

    expect(screen.getByRole('link', { name: 'Detalhes: Bardos do Byte' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Detalhes: Tropa Livre' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Detalhes: Pixel Pirates' })).not.toBeInTheDocument()
  })

  it('closes a modal opened by address alone by going to the board', async () => {
    const user = userEvent.setup()
    const { history } = renderApp('/?team=t-1')

    const dialog = await screen.findByRole('dialog', { name: 'Pixel Pirates' })
    await user.click(within(dialog).getByRole('button', { name: 'Fechar' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(history.location.search).toBe('')
  })

  it('opens the team in a modal with a shareable address and closes back to the list', async () => {
    const user = userEvent.setup()
    const { history } = renderApp('/')

    const filter = await screen.findByRole('group', { name: 'Eu tenho habilidades com' })
    await user.click(within(filter).getByRole('button', { name: /Arte/ }))
    await user.click(screen.getByRole('link', { name: 'Detalhes: Pixel Pirates' }))

    const dialog = await screen.findByRole('dialog', { name: 'Pixel Pirates' })
    expect(await within(dialog).findByText('Bia')).toBeInTheDocument()
    expect(within(dialog).getByRole('link', { name: 'Entre' })).toBeInTheDocument()
    expect(history.location.pathname).toBe('/teams/t-1')

    await user.click(within(dialog).getByRole('button', { name: 'Fechar' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(history.location.pathname).toBe('/')
    expect(within(filter).getByRole('button', { name: /Arte/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.queryByRole('link', { name: 'Detalhes: Bardos do Byte' })).not.toBeInTheDocument()
  })

  it('ignores a team parameter that is not an id', async () => {
    renderApp('/?team=../me')

    expect(await screen.findByRole('link', { name: /Crie seu time/ })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows the full team page when the address is opened directly', async () => {
    renderApp('/teams/t-1')

    expect(await screen.findByRole('heading', { name: /Pixel Pirates/ })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
