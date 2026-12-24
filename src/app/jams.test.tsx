import { QueryClientProvider } from '@tanstack/react-query'
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createQueryClient } from '@/app/query-client'
import { routeTree } from '@/app/routeTree.gen'
import type { JamEvent } from '@/entities/jam'
import { setTokens } from '@/shared/api/tokens'
import { API, http, HttpResponse, server } from '@/test/server'

const verao: JamEvent = {
  id: 'jam-1',
  slug: 'jam-de-verao',
  name: 'Jam de Verão',
  description: 'Uma jam de 72 horas.',
  theme: null,
  starts_at: '2026-01-01T12:00:00.000Z',
  ends_at: '2099-01-01T12:00:00.000Z',
  itch_io_url: 'https://itch.io/jam/jam-de-verao',
  teams_count: 4,
}
const outono: JamEvent = {
  ...verao,
  id: 'jam-2',
  slug: 'jam-de-outono',
  name: 'Jam de Outono',
  starts_at: '2020-01-01T12:00:00.000Z',
  ends_at: '2020-01-03T12:00:00.000Z',
  itch_io_url: null,
  teams_count: 1,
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
  return { history }
}

function loginAs({ admin }: { admin: boolean }) {
  setTokens({ access_token: 'a', refresh_token: 'r' })
  server.use(
    http.get(`${API}/me`, () =>
      HttpResponse.json({
        account: {
          id: 'acc-1',
          name: 'Ana',
          email: 'ana@example.com',
          telegram: null,
          skills: [],
          admin,
        },
      }),
    ),
  )
}

describe('Managing jams', () => {
  let jams: JamEvent[]

  beforeEach(() => {
    jams = [verao, outono]
    server.use(http.get(`${API}/events`, () => HttpResponse.json({ events: jams })))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('lists every jam with its status, team count and edit link', async () => {
    loginAs({ admin: true })
    renderApp('/jams')

    expect(await screen.findByRole('heading', { name: 'Jams' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Editar Jam de Verão' })).toHaveAttribute(
      'href',
      '/jams/jam-de-verao/edit',
    )
    expect(screen.getByRole('link', { name: 'Editar Jam de Outono' })).toBeInTheDocument()
    expect(screen.getByText('Acontecendo agora')).toBeInTheDocument()
    expect(screen.getByText('Encerrada')).toBeInTheDocument()
    expect(screen.getByText(/4 times/)).toBeInTheDocument()
    expect(screen.getByText(/1 time$/)).toBeInTheDocument()
  })

  it('edits a jam from the list, sending only what changed, and shows it there', async () => {
    loginAs({ admin: true })
    let body: unknown
    server.use(
      http.patch(`${API}/events/jam-de-verao`, async ({ request }) => {
        body = await request.json()
        const saved = { ...verao, ...(body as { event: Partial<JamEvent> }).event }
        jams = [saved, outono]
        return HttpResponse.json({ event: saved })
      }),
    )
    const user = userEvent.setup()
    const { history } = renderApp('/jams')

    await user.click(await screen.findByRole('link', { name: 'Editar Jam de Verão' }))

    const name = await screen.findByLabelText('Nome')
    expect(name).toHaveValue('Jam de Verão')
    expect(screen.getByLabelText('Descrição')).toHaveValue('Uma jam de 72 horas.')
    expect(screen.getByLabelText('Link da jam no itch.io')).toHaveValue(verao.itch_io_url)

    await user.clear(name)
    await user.type(name, 'Jam de Verão 2026')
    await user.type(screen.getByLabelText('Tema'), 'Maré alta')
    await user.clear(screen.getByLabelText('Link da jam no itch.io'))
    await user.click(screen.getByRole('button', { name: 'Atualizar' }))

    expect(
      await screen.findByRole('link', { name: 'Editar Jam de Verão 2026' }),
    ).toBeInTheDocument()
    expect(history.location.pathname).toBe('/jams')
    expect(body).toEqual({
      event: {
        name: 'Jam de Verão 2026',
        theme: 'Maré alta',
        itch_io_url: null,
      },
    })
  })

  it('shows the errors of the API under their fields and stays on the form', async () => {
    loginAs({ admin: true })
    server.use(
      http.patch(`${API}/events/jam-de-verao`, () =>
        HttpResponse.json(
          { errors: [{ field: 'itch_io_url', message: 'já está em uso' }] },
          { status: 422 },
        ),
      ),
    )
    const { history } = renderApp('/jams/jam-de-verao/edit')

    await userEvent.type(
      await screen.findByLabelText('Link da jam no itch.io'),
      '{Control>}a{/Control}https://itch.io/jam/outra',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Atualizar' }))

    expect(await screen.findByText(/já está em uso/)).toBeInTheDocument()
    expect(history.location.pathname).toBe('/jams/jam-de-verao/edit')
  })

  it('reopens the form with what another admin saved meanwhile', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    loginAs({ admin: true })
    const user = userEvent.setup()
    renderApp('/jams/jam-de-verao/edit')

    expect(await screen.findByLabelText('Nome')).toHaveValue('Jam de Verão')
    await user.click(screen.getByRole('link', { name: 'Cancelar' }))
    const edit = await screen.findByRole('link', { name: 'Editar Jam de Verão' })

    jams = [{ ...verao, name: 'Jam de Verão 2026' }, outono]
    vi.setSystemTime(Date.now() + 60_000)
    await user.click(edit)

    expect(await screen.findByLabelText('Nome')).toHaveValue('Jam de Verão 2026')
  })

  it('goes back to the list without a request when nothing changed', async () => {
    loginAs({ admin: true })
    let requests = 0
    server.use(
      http.patch(`${API}/events/jam-de-verao`, () => {
        requests += 1
        return HttpResponse.json({ event: verao })
      }),
    )
    const { history } = renderApp('/jams/jam-de-verao/edit')

    await userEvent.click(await screen.findByRole('button', { name: 'Atualizar' }))

    expect(await screen.findByRole('heading', { name: 'Jams' })).toBeInTheDocument()
    expect(history.location.pathname).toBe('/jams')
    expect(requests).toBe(0)
  })

  it('says so when the jam to edit does not exist', async () => {
    loginAs({ admin: true })
    renderApp('/jams/nenhuma/edit')

    expect(await screen.findByRole('heading', { name: 'Jam não encontrada' })).toBeInTheDocument()
  })

  it.each([
    ['/jams', 'Só administradores podem gerenciar jams'],
    ['/jams/jam-de-verao/edit', 'Só administradores podem editar jams'],
  ])('keeps accounts that are not admin out of %s', async (path, message) => {
    loginAs({ admin: false })
    renderApp(path)

    expect(await screen.findByRole('heading', { name: message })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Editar/ })).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Nome')).not.toBeInTheDocument()
  })

  it('sends visitors to log in', async () => {
    const { history } = renderApp('/jams')

    await waitFor(() => expect(history.location.pathname).toBe('/login'))
  })
})
