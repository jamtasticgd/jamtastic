import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { setTokens } from '@/shared/api/tokens'
import { renderWithRouter } from '@/test/render'
import { API, http, HttpResponse, server } from '@/test/server'
import { TeamForm } from './team-form'

describe('TeamForm (new team)', () => {
  it('uses the sketch labels and creates the team in its jam with approval on by default', async () => {
    setTokens({ access_token: 'a', refresh_token: 'r' })
    let body: { team: Record<string, unknown> } | undefined
    server.use(
      http.post(`${API}/events/jam-de-verao/teams`, async ({ request }) => {
        body = (await request.json()) as { team: Record<string, unknown> }
        return HttpResponse.json(
          {
            team: {
              id: 't-9',
              slug: 'pixel-pirates',
              ...body.team,
              members_count: 1,
              owner: { id: 'a', name: 'Ana' },
              event: {
                id: 'jam-1',
                slug: 'jam-de-verao',
                name: 'Jam de Verão',
                starts_at: '2026-01-01T00:00:00Z',
                ends_at: '2099-01-01T00:00:00Z',
              },
              created_at: '2026-12-21T12:00:00Z',
              members: [],
              membership: null,
            },
          },
          { status: 201 },
        )
      }),
    )
    const onSaved = vi.fn()
    renderWithRouter(<TeamForm jamSlug="jam-de-verao" onSaved={onSaved} />)
    await userEvent.type(await screen.findByLabelText('Meu time se chama'), 'Pixel Pirates')
    await userEvent.type(screen.getByLabelText('Pretendemos fazer'), 'Um jogo')
    expect(screen.getByText('E por isso procuramos pessoas com habilidades em')).toBeInTheDocument()
    expect(
      screen.getByRole('switch', {
        name: 'Eu gostaria de aprovar as pessoas que entram no meu time',
      }),
    ).toBeChecked()
    expect(screen.queryByRole('switch', { name: 'Time fechado' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /Criar meu time!/ }))
    await waitFor(() => expect(onSaved).toHaveBeenCalled())
    expect(body?.team).toMatchObject({
      name: 'Pixel Pirates',
      description: 'Um jogo',
      approve_new_members: true,
    })
  })

  it('requires a name and description', async () => {
    renderWithRouter(<TeamForm onSaved={vi.fn()} />)
    await userEvent.click(await screen.findByRole('button', { name: /Criar meu time!/ }))
    expect(await screen.findByText('Informe o nome do time')).toBeInTheDocument()
    expect(screen.getByText('Descreva o time')).toBeInTheDocument()
  })
})
