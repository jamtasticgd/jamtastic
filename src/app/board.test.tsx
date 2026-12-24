import { QueryClientProvider } from '@tanstack/react-query'
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { createQueryClient } from '@/app/query-client'
import { setTokens } from '@/shared/api/tokens'
import type { JamEvent } from '@/entities/jam'
import type { TeamDetail, TeamSummary } from '@/entities/team'
import { routeTree } from '@/app/routeTree.gen'
import { API, http, HttpResponse, server } from '@/test/server'

const ana = { id: 'acc-1', name: 'Ana' }

function summary(overrides: Partial<TeamSummary> = {}): TeamSummary {
  return {
    id: 't-1',
    slug: 'pixel-pirates',
    name: 'Pixel Pirates',
    description: 'Um time de piratas.',
    approve_new_members: true,
    closed: false,
    skills: ['art'],
    members_count: 2,
    owner: ana,
    event: {
      id: 'jam-1',
      slug: 'jam-de-verao',
      name: 'Jam de Verão',
      starts_at: '2026-01-01T00:00:00Z',
      ends_at: '2099-01-01T00:00:00Z',
    },
    created_at: '2026-12-21T12:00:00Z',
    ...overrides,
  }
}

const teams = [
  summary(),
  summary({ id: 't-2', slug: 'bardos-do-byte', name: 'Bardos do Byte', skills: ['code'] }),
  summary({
    id: 't-3',
    slug: 'cafe-com-bugs',
    name: 'Café com Bugs',
    skills: ['art'],
    closed: true,
  }),
  summary({ id: 't-4', slug: 'tropa-livre', name: 'Tropa Livre', skills: [] }),
]

const detail: TeamDetail = {
  ...summary(),
  members: [
    { id: 'm-1', kind: 'admin', approved: true, account: ana },
    { id: 'm-2', kind: 'member', approved: true, account: { id: 'acc-2', name: 'Bia' } },
  ],
  membership: null,
}

const day = 24 * 60 * 60 * 1000
const jams: JamEvent[] = [
  {
    id: 'jam-1',
    slug: 'jam-de-verao',
    name: 'Jam de Verão',
    description: null,
    theme: 'Maré alta',
    starts_at: new Date(Date.now() - day).toISOString(),
    ends_at: new Date(Date.now() + day).toISOString(),
    itch_io_url: null,
    teams_count: 4,
  },
  {
    id: 'jam-2',
    slug: 'jam-de-outono',
    name: 'Jam de Outono',
    description: null,
    theme: null,
    starts_at: new Date(Date.now() - 60 * day).toISOString(),
    ends_at: new Date(Date.now() - 58 * day).toISOString(),
    itch_io_url: null,
    teams_count: 1,
  },
]
const pastTeams = [
  summary({
    id: 't-9',
    slug: 'veteranos',
    name: 'Veteranos',
    event: {
      id: 'jam-2',
      slug: 'jam-de-outono',
      name: 'Jam de Outono',
      starts_at: '2020-01-01T00:00:00Z',
      ends_at: '2020-01-03T00:00:00Z',
    },
  }),
]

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
      http.get(`${API}/events`, () => HttpResponse.json({ events: jams })),
      http.get(`${API}/events/jam-de-verao/teams`, () => HttpResponse.json({ teams })),
      http.get(`${API}/events/jam-de-outono/teams`, () => HttpResponse.json({ teams: pastTeams })),
      http.get(`${API}/events/jam-de-verao/teams/pixel-pirates`, () =>
        HttpResponse.json({ team: detail }),
      ),
    )
  })

  it('shows the running jam, a create button for it and its teams, with closed ones marked', async () => {
    renderApp('/')

    expect(await screen.findByRole('link', { name: /Crie seu time/ })).toHaveAttribute(
      'href',
      '/jams/jam-de-verao/teams/new',
    )
    expect(screen.getByRole('heading', { name: 'Jam de Verão' })).toBeInTheDocument()
    expect(screen.getByText('Tema: Maré alta')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Jam de Verão' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByText(/Nossa comunidade possui pessoas/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Detalhes: Pixel Pirates' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Fechado: Café com Bugs' })).toBeInTheDocument()
  })

  it('switches to an ended jam, showing its teams and no create button', async () => {
    const user = userEvent.setup()
    const { history } = renderApp('/')

    await user.click(await screen.findByRole('link', { name: 'Jam de Outono' }))

    expect(await screen.findByRole('link', { name: 'Detalhes: Veteranos' })).toBeInTheDocument()
    expect(screen.getByText('Encerrada')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Crie seu time/ })).not.toBeInTheDocument()
    expect(history.location.search).toBe('?jam=jam-de-outono')
  })

  it('shows in the modal that an ended jam takes no new members', async () => {
    server.use(
      http.get(`${API}/events/jam-de-outono/teams/veteranos`, () =>
        HttpResponse.json({ team: { ...detail, ...pastTeams[0], membership: null } }),
      ),
    )
    const user = userEvent.setup()
    renderApp('/?jam=jam-de-outono')

    await user.click(await screen.findByRole('link', { name: 'Detalhes: Veteranos' }))

    const dialog = await screen.findByRole('dialog', { name: 'Veteranos' })
    expect(
      await within(dialog).findByText('Esta jam já terminou e não aceita novos membros.'),
    ).toBeInTheDocument()
    expect(within(dialog).queryByRole('link', { name: 'Entre' })).not.toBeInTheDocument()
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
    const { history } = renderApp('/?team=pixel-pirates')

    const dialog = await screen.findByRole('dialog', { name: 'Pixel Pirates' })
    await user.click(within(dialog).getByRole('button', { name: 'Fechar' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(history.location.search).toBe('?jam=jam-de-verao')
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
    expect(history.location.pathname).toBe('/jams/jam-de-verao/teams/pixel-pirates')

    await user.click(within(dialog).getByRole('button', { name: 'Fechar' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(history.location.pathname).toBe('/')
    expect(within(filter).getByRole('button', { name: /Arte/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.queryByRole('link', { name: 'Detalhes: Bardos do Byte' })).not.toBeInTheDocument()
  })

  it('ignores a team parameter that is not a slug', async () => {
    renderApp('/?team=../me')

    expect(await screen.findByRole('link', { name: /Crie seu time/ })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows the full team page when the address is opened directly', async () => {
    renderApp('/jams/jam-de-verao/teams/pixel-pirates')

    expect(await screen.findByRole('heading', { name: /Pixel Pirates/ })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('sends an old team link, by id, to the current address', async () => {
    server.use(http.get(`${API}/teams/t-1`, () => HttpResponse.json({ team: detail })))
    const { history } = renderApp('/teams/t-1')

    expect(await screen.findByRole('heading', { name: /Pixel Pirates/ })).toBeInTheDocument()
    expect(history.location.pathname).toBe('/jams/jam-de-verao/teams/pixel-pirates')
  })

  it('says so when an old team link leads nowhere', async () => {
    server.use(
      http.get(`${API}/teams/t-0`, () => HttpResponse.json({ error: 'x' }, { status: 404 })),
    )
    renderApp('/teams/t-0')

    expect(await screen.findByRole('heading', { name: 'Time não encontrado' })).toBeInTheDocument()
  })

  it("shows the jam on the board when a team's address is cut down to its jam", async () => {
    const { history } = renderApp('/jams/jam-de-outono')

    expect(await screen.findByRole('link', { name: 'Detalhes: Veteranos' })).toBeInTheDocument()
    expect(history.location.search).toBe('?jam=jam-de-outono')
  })

  it('creates a team only from a chosen jam', async () => {
    setTokens({ access_token: 'a', refresh_token: 'r' })
    server.use(
      http.get(`${API}/me`, () =>
        HttpResponse.json({ account: { id: 'acc-1', name: 'Ana', skills: [] } }),
      ),
    )
    renderApp('/jams/nenhuma/teams/new')

    expect(
      await screen.findByRole('heading', { name: 'Escolha uma jam para criar seu time' }),
    ).toBeInTheDocument()
    cleanup()

    renderApp('/jams/jam-de-verao/teams/new')
    expect(await screen.findByLabelText('Meu time se chama')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Jam de Verão' })).toHaveAttribute(
      'href',
      '/?jam=jam-de-verao',
    )
  })
})
