import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { setTokens } from '@/shared/api/tokens'
import { renderWithRouter } from '@/test/render'
import { API, http, HttpResponse, server } from '@/test/server'
import { JamForm } from './jam-form'

const itchIOJam = {
  url: 'https://itch.io/jam/jam-and-friends',
  name: 'Jam & Friends 2027',
  starts_at: '2026-12-31T23:00:00.000Z',
  ends_at: '2027-12-31T22:59:59.000Z',
}

describe('JamForm', () => {
  it('fills the name and dates from itch.io and creates the jam with its link', async () => {
    setTokens({ access_token: 'a', refresh_token: 'r' })
    let requestedUrl: string | null = null
    let body: { event: Record<string, unknown> } | undefined
    server.use(
      http.get(`${API}/itch_io/jam`, ({ request }) => {
        requestedUrl = new URL(request.url).searchParams.get('url')
        return HttpResponse.json({ jam: itchIOJam })
      }),
      http.post(`${API}/events`, async ({ request }) => {
        body = (await request.json()) as { event: Record<string, unknown> }
        return HttpResponse.json(
          { event: { id: 'jam-9', teams_count: 0, ...body.event } },
          { status: 201 },
        )
      }),
    )
    const onSaved = vi.fn()
    renderWithRouter(<JamForm onSaved={onSaved} />)

    await userEvent.type(
      await screen.findByLabelText('Link da jam no itch.io'),
      'https://itch.io/jam/jam-and-friends/entries',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Buscar no itch.io' }))

    await waitFor(() => expect(screen.getByLabelText('Nome')).toHaveValue('Jam & Friends 2027'))
    expect(requestedUrl).toBe('https://itch.io/jam/jam-and-friends/entries')
    expect(screen.getByLabelText('Link da jam no itch.io')).toHaveValue(itchIOJam.url)

    await userEvent.type(screen.getByLabelText('Tema'), 'Maré alta')
    await userEvent.click(screen.getByRole('button', { name: /Criar jam/ }))

    await waitFor(() => expect(onSaved).toHaveBeenCalled())
    expect(body?.event).toEqual({
      name: 'Jam & Friends 2027',
      theme: 'Maré alta',
      description: null,
      starts_at: itchIOJam.starts_at,
      ends_at: itchIOJam.ends_at,
      itch_io_url: itchIOJam.url,
    })
  })

  it('shows why itch.io could not be read under the link', async () => {
    setTokens({ access_token: 'a', refresh_token: 'r' })
    server.use(
      http.get(`${API}/itch_io/jam`, () =>
        HttpResponse.json(
          { errors: [{ field: null, message: 'Este não é o link de uma jam do itch.io.' }] },
          { status: 422 },
        ),
      ),
    )
    renderWithRouter(<JamForm onSaved={vi.fn()} />)

    await userEvent.type(
      await screen.findByLabelText('Link da jam no itch.io'),
      'https://example.com',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Buscar no itch.io' }))

    expect(await screen.findByText('Este não é o link de uma jam do itch.io.')).toBeInTheDocument()
    expect(screen.getByLabelText('Nome')).toHaveValue('')
  })

  it('searches itch.io when Enter is pressed in the link, without creating the jam', async () => {
    setTokens({ access_token: 'a', refresh_token: 'r' })
    const created = vi.fn()
    server.use(
      http.get(`${API}/itch_io/jam`, () => HttpResponse.json({ jam: itchIOJam })),
      http.post(`${API}/events`, () => {
        created()
        return HttpResponse.json({}, { status: 500 })
      }),
    )
    renderWithRouter(<JamForm onSaved={vi.fn()} />)

    await userEvent.type(
      await screen.findByLabelText('Link da jam no itch.io'),
      'https://itch.io/jam/jam-and-friends{Enter}',
    )

    await waitFor(() => expect(screen.getByLabelText('Nome')).toHaveValue('Jam & Friends 2027'))
    expect(screen.queryByText('Informe o nome da jam')).not.toBeInTheDocument()
    expect(created).not.toHaveBeenCalled()
  })

  it('asks for a link before searching itch.io', async () => {
    renderWithRouter(<JamForm onSaved={vi.fn()} />)

    await userEvent.click(await screen.findByRole('button', { name: 'Buscar no itch.io' }))

    expect(await screen.findByText('Cole o link da jam no itch.io')).toBeInTheDocument()
  })

  it('creates a jam without itch.io', async () => {
    setTokens({ access_token: 'a', refresh_token: 'r' })
    let body: { event: Record<string, unknown> } | undefined
    server.use(
      http.post(`${API}/events`, async ({ request }) => {
        body = (await request.json()) as { event: Record<string, unknown> }
        return HttpResponse.json(
          { event: { id: 'jam-9', teams_count: 0, ...body.event } },
          { status: 201 },
        )
      }),
    )
    const onSaved = vi.fn()
    renderWithRouter(<JamForm onSaved={onSaved} />)

    await userEvent.type(await screen.findByLabelText('Nome'), 'Jam de Verão')
    await userEvent.type(screen.getByLabelText('Início'), '2027-01-10T10:00:00')
    await userEvent.type(screen.getByLabelText('Fim'), '2027-01-12T18:00:00')
    await userEvent.click(screen.getByRole('button', { name: /Criar jam/ }))

    await waitFor(() => expect(onSaved).toHaveBeenCalled())
    expect(body?.event).toMatchObject({
      name: 'Jam de Verão',
      itch_io_url: null,
      starts_at: new Date('2027-01-10T10:00:00').toISOString(),
    })
  })

  it('requires a name and dates, with the end after the start', async () => {
    renderWithRouter(<JamForm onSaved={vi.fn()} />)

    await userEvent.type(await screen.findByLabelText('Início'), '2027-01-12T18:00:00')
    await userEvent.type(screen.getByLabelText('Fim'), '2027-01-10T10:00:00')
    await userEvent.click(screen.getByRole('button', { name: /Criar jam/ }))

    expect(await screen.findByText('Informe o nome da jam')).toBeInTheDocument()
    expect(screen.getByText('O fim deve ser depois do início')).toBeInTheDocument()
  })
})
