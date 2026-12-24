import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { setTokens } from '@/shared/api/tokens'
import type { Membership, TeamDetail, TeamMember } from '@/entities/team'
import { renderWithRouter } from '@/test/render'
import { API, http, HttpResponse, server } from '@/test/server'
import { TeamDetailView } from './team-detail-view'

const ana = { id: 'acc-1', name: 'Ana' }
const bia = { id: 'acc-2', name: 'Bia' }
const caio = { id: 'acc-3', name: 'Caio' }

const ownerMember: TeamMember = { id: 'm-1', kind: 'admin', approved: true, account: ana }

function team(overrides: Partial<TeamDetail> = {}): TeamDetail {
  return {
    id: 't-1',
    slug: 'pixel-pirates',
    name: 'Pixel Pirates',
    description: 'Um time de piratas.',
    approve_new_members: true,
    closed: false,
    skills: ['code', 'audio'],
    members_count: 1,
    owner: ana,
    event: {
      id: 'jam-1',
      slug: 'jam-de-verao',
      name: 'Jam de Verão',
      starts_at: '2026-01-01T00:00:00Z',
      ends_at: '2099-01-01T00:00:00Z',
    },
    created_at: '2026-12-21T12:00:00Z',
    members: [ownerMember],
    membership: null,
    ...overrides,
  }
}

const login = () => setTokens({ access_token: 'a', refresh_token: 'r' })

describe('TeamDetailView', () => {
  it('anonymous: invites to log in and shows no join button', async () => {
    renderWithRouter(<TeamDetailView team={team()} />)
    expect(await screen.findByRole('heading', { name: 'Pixel Pirates' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Entre' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Participar/ })).not.toBeInTheDocument()
    expect(screen.queryByText('Solicitações')).not.toBeInTheDocument()
  })

  it('participant: shows the team as the read-only form from the sketch', async () => {
    login()
    renderWithRouter(
      <TeamDetailView
        team={team({
          members: [ownerMember, { id: 'm-2', kind: 'member', approved: true, account: bia }],
          membership: { id: 'm-2', kind: 'member', approved: true },
        })}
      />,
    )
    const name = await screen.findByLabelText('Meu time se chama')
    expect(name).toHaveValue('Pixel Pirates')
    expect(name).toHaveAttribute('readonly')
    expect(screen.getByLabelText('Pretendemos fazer')).toHaveValue('Um time de piratas.')
    expect(screen.getByLabelText('Pretendemos fazer')).toHaveAttribute('readonly')
    const skills = screen.getByRole('group', {
      name: 'E por isso procuramos pessoas com habilidades em',
    })
    await waitFor(() => expect(within(skills).getAllByRole('button')).toHaveLength(5))
    for (const button of within(skills).getAllByRole('button'))
      expect(button).toHaveAttribute('aria-disabled', 'true')
    expect(within(skills).getByRole('button', { name: /Programação/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(within(skills).getByRole('button', { name: /Arte/ })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(screen.queryByText('Qualquer habilidade')).not.toBeInTheDocument()
    await userEvent.click(within(skills).getByRole('button', { name: /Arte/ }))
    expect(within(skills).getByRole('button', { name: /Arte/ })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(screen.getByRole('button', { name: /Sair do time/ })).toBeInTheDocument()
    expect(screen.getByText('Ana').closest('li')).toHaveTextContent('dono')
  })

  it('non-member: a team looking for no particular skill says so', async () => {
    renderWithRouter(<TeamDetailView team={team({ skills: [] })} />)
    expect(await screen.findByText('Qualquer habilidade')).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: /procuramos/ })).not.toBeInTheDocument()
  })

  it('logged in non-member: joins the team', async () => {
    login()
    let joined = false
    server.use(
      http.post(`${API}/events/jam-de-verao/teams/pixel-pirates/memberships`, () => {
        joined = true
        return HttpResponse.json(
          { membership: { id: 'm-9', kind: 'member', approved: false } },
          { status: 201 },
        )
      }),
    )
    renderWithRouter(<TeamDetailView team={team()} />)
    await userEvent.click(await screen.findByRole('button', { name: /Participar do time/ }))
    await waitFor(() => expect(joined).toBe(true))
  })

  it('closed team: logged in non-member sees it is closed and cannot join', async () => {
    login()
    renderWithRouter(<TeamDetailView team={team({ closed: true })} />)
    expect(await screen.findByText('Fechado')).toBeInTheDocument()
    expect(
      screen.getByText('Este time está fechado e não aceita novos membros.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Participar/ })).not.toBeInTheDocument()
  })

  it('ended jam: logged in non-member sees the jam has ended and cannot join', async () => {
    login()
    renderWithRouter(
      <TeamDetailView
        team={team({
          event: {
            id: 'jam-2',
            slug: 'jam-de-outono',
            name: 'Jam de Outono',
            starts_at: '2020-01-01T00:00:00Z',
            ends_at: '2020-01-03T00:00:00Z',
          },
        })}
      />,
    )
    expect(
      await screen.findByText('Esta jam já terminou e não aceita novos membros.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Participar/ })).not.toBeInTheDocument()
  })

  it('ended jam: anonymous sees the jam has ended and no login prompt', async () => {
    renderWithRouter(
      <TeamDetailView
        team={team({
          event: {
            id: 'jam-2',
            slug: 'jam-de-outono',
            name: 'Jam de Outono',
            starts_at: '2020-01-01T00:00:00Z',
            ends_at: '2020-01-03T00:00:00Z',
          },
        })}
      />,
    )
    expect(
      await screen.findByText('Esta jam já terminou e não aceita novos membros.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Entre' })).not.toBeInTheDocument()
  })

  it('ended jam: a pending member can still cancel the request', async () => {
    login()
    const membership: Membership = { id: 'm-9', kind: 'member', approved: false }
    renderWithRouter(
      <TeamDetailView
        team={team({
          event: {
            id: 'jam-2',
            slug: 'jam-de-outono',
            name: 'Jam de Outono',
            starts_at: '2020-01-01T00:00:00Z',
            ends_at: '2020-01-03T00:00:00Z',
          },
          membership,
        })}
      />,
    )
    expect(await screen.findByText('Aguardando aprovação')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cancelar pedido' })).toBeInTheDocument()
  })

  it('closed team: a pending member can still cancel the request', async () => {
    login()
    const membership: Membership = { id: 'm-9', kind: 'member', approved: false }
    renderWithRouter(<TeamDetailView team={team({ closed: true, membership })} />)
    expect(await screen.findByText('Aguardando aprovação')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cancelar pedido' })).toBeInTheDocument()
  })

  it('pending member: shows waiting state and can cancel the request', async () => {
    login()
    const membership: Membership = { id: 'm-9', kind: 'member', approved: false }
    let cancelled = false
    server.use(
      http.delete(`${API}/events/jam-de-verao/teams/pixel-pirates/memberships/m-9`, () => {
        cancelled = true
        return new HttpResponse(null, { status: 204 })
      }),
    )
    renderWithRouter(<TeamDetailView team={team({ membership })} />)
    expect(await screen.findByText('Aguardando aprovação')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Participar/ })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar pedido' }))
    await waitFor(() => expect(cancelled).toBe(true))
  })

  it('approved member: can leave the team', async () => {
    login()
    const membership: Membership = { id: 'm-5', kind: 'member', approved: true }
    let left = false
    server.use(
      http.delete(`${API}/events/jam-de-verao/teams/pixel-pirates/memberships/m-5`, () => {
        left = true
        return new HttpResponse(null, { status: 204 })
      }),
    )
    renderWithRouter(
      <TeamDetailView
        team={team({
          membership,
          members: [ownerMember, { ...membership, account: bia }],
          members_count: 2,
        })}
      />,
    )
    await userEvent.click(await screen.findByRole('button', { name: /Sair do time/ }))
    expect(left).toBe(false)
    await userEvent.click(
      await screen.findByRole('button', { name: 'Sair do time', hidden: false }),
    )
    await waitFor(() => expect(left).toBe(true))
    expect(screen.queryByText('Solicitações')).not.toBeInTheDocument()
  })

  it('owner: edits on the team screen and approves or rejects requests', async () => {
    login()
    const approved: string[] = []
    const removed: string[] = []
    server.use(
      http.post(
        `${API}/events/jam-de-verao/teams/pixel-pirates/memberships/:id/approval`,
        ({ params }) => {
          approved.push(String(params.id))
          return HttpResponse.json({ membership: {} })
        },
      ),
      http.delete(
        `${API}/events/jam-de-verao/teams/pixel-pirates/memberships/:id`,
        ({ params }) => {
          removed.push(String(params.id))
          return new HttpResponse(null, { status: 204 })
        },
      ),
    )
    renderWithRouter(
      <TeamDetailView
        team={team({
          membership: { id: 'm-1', kind: 'admin', approved: true },
          pending_members: [
            { id: 'm-2', kind: 'member', approved: false, account: bia },
            { id: 'm-3', kind: 'member', approved: false, account: caio },
          ],
        })}
      />,
    )
    expect(await screen.findByLabelText('Meu time se chama')).toHaveValue('Pixel Pirates')
    expect(screen.queryByRole('link', { name: /Editar/ })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Excluir/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Atualizar/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Participar/ })).not.toBeInTheDocument()

    expect(screen.getByText('Solicitações')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Aprovar Bia' }))
    await userEvent.click(screen.getByRole('button', { name: 'Rejeitar Caio' }))
    await waitFor(() => {
      expect(approved).toEqual(['m-2'])
      expect(removed).toEqual(['m-3'])
    })
  })

  it('owner: after the jam ends, requests can be rejected but not approved', async () => {
    login()
    renderWithRouter(
      <TeamDetailView
        team={team({
          event: {
            id: 'jam-2',
            slug: 'jam-de-outono',
            name: 'Jam de Outono',
            starts_at: '2020-01-01T00:00:00Z',
            ends_at: '2020-01-03T00:00:00Z',
          },
          membership: { id: 'm-1', kind: 'admin', approved: true },
          pending_members: [{ id: 'm-2', kind: 'member', approved: false, account: bia }],
        })}
      />,
    )
    expect(
      await screen.findByText('Esta jam já terminou: os pedidos não podem mais ser aprovados.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Aprovar Bia' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Rejeitar Bia' })).toBeInTheDocument()
  })

  it('owner: hides requests when there are none', async () => {
    login()
    renderWithRouter(
      <TeamDetailView
        team={team({
          membership: { id: 'm-1', kind: 'admin', approved: true },
          pending_members: [],
        })}
      />,
    )
    expect(await screen.findByText('Membros')).toBeInTheDocument()
    expect(screen.queryByText('Solicitações')).not.toBeInTheDocument()
  })

  it('owner: saves changes, including closing the team', async () => {
    login()
    let body: { team: Record<string, unknown> } | undefined
    server.use(
      http.patch(`${API}/events/jam-de-verao/teams/pixel-pirates`, async ({ request }) => {
        body = (await request.json()) as { team: Record<string, unknown> }
        return HttpResponse.json({ team: team({ ...body.team, membership: null }) })
      }),
    )
    renderWithRouter(
      <TeamDetailView
        team={team({
          membership: { id: 'm-1', kind: 'admin', approved: true },
          pending_members: [],
        })}
      />,
    )
    const name = await screen.findByLabelText('Meu time se chama')
    await userEvent.clear(name)
    await userEvent.type(name, 'Novo nome')
    await userEvent.click(screen.getByRole('switch', { name: 'Time fechado' }))
    await userEvent.click(screen.getByRole('button', { name: /Atualizar/ }))
    await waitFor(() => expect(body).toBeDefined())
    expect(body?.team).toMatchObject({ name: 'Novo nome', closed: true, skills: ['code', 'audio'] })
  })

  it('owner: deleting the team asks for confirmation', async () => {
    login()
    let deleted = false
    server.use(
      http.delete(`${API}/events/jam-de-verao/teams/pixel-pirates`, () => {
        deleted = true
        return new HttpResponse(null, { status: 204 })
      }),
    )
    renderWithRouter(
      <TeamDetailView
        team={team({
          membership: { id: 'm-1', kind: 'admin', approved: true },
          pending_members: [],
        })}
      />,
    )
    await userEvent.click(await screen.findByRole('button', { name: /Excluir/ }))
    expect(deleted).toBe(false)
    await userEvent.click(await screen.findByRole('button', { name: 'Excluir time' }))
    await waitFor(() => expect(deleted).toBe(true))
  })

  it('owner: removing a member asks for confirmation', async () => {
    login()
    const removed: string[] = []
    server.use(
      http.delete(
        `${API}/events/jam-de-verao/teams/pixel-pirates/memberships/:id`,
        ({ params }) => {
          removed.push(String(params.id))
          return new HttpResponse(null, { status: 204 })
        },
      ),
    )
    renderWithRouter(
      <TeamDetailView
        team={team({
          membership: { id: 'm-1', kind: 'admin', approved: true },
          members: [ownerMember, { id: 'm-2', kind: 'member', approved: true, account: bia }],
          pending_members: [],
        })}
      />,
    )
    await userEvent.click(await screen.findByRole('button', { name: 'Remover Bia' }))
    expect(removed).toEqual([])
    await userEvent.click(await screen.findByRole('button', { name: 'Remover' }))
    await waitFor(() => expect(removed).toEqual(['m-2']))
  })
})
