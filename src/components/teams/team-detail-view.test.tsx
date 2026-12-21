import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { setTokens } from '@/lib/tokens'
import type { Membership, TeamDetail, TeamMember } from '@/lib/types'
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
    name: 'Pixel Pirates',
    description: 'Um time de piratas.',
    approve_new_members: true,
    closed: false,
    skills: ['code', 'audio'],
    members_count: 1,
    owner: ana,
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
    expect(screen.queryByText('Pedidos pendentes')).not.toBeInTheDocument()
  })

  it('logged in non-member: joins the team', async () => {
    login()
    let joined = false
    server.use(
      http.post(`${API}/teams/t-1/memberships`, () => {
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
      http.delete(`${API}/teams/t-1/memberships/m-9`, () => {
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
      http.delete(`${API}/teams/t-1/memberships/m-5`, () => {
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
    await waitFor(() => expect(left).toBe(true))
    expect(screen.queryByText('Pedidos pendentes')).not.toBeInTheDocument()
  })

  it('owner: sees pending members and can approve, reject and edit', async () => {
    login()
    const approved: string[] = []
    const removed: string[] = []
    server.use(
      http.post(`${API}/teams/t-1/memberships/:id/approval`, ({ params }) => {
        approved.push(String(params.id))
        return HttpResponse.json({ membership: {} })
      }),
      http.delete(`${API}/teams/t-1/memberships/:id`, ({ params }) => {
        removed.push(String(params.id))
        return new HttpResponse(null, { status: 204 })
      }),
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
    expect(await screen.findByText('Você é o dono deste time.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Editar/ })).toHaveAttribute('href', '/teams/t-1/edit')
    expect(screen.getByRole('button', { name: /Excluir/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Participar/ })).not.toBeInTheDocument()

    const pending = screen.getByText('Pedidos pendentes').closest('div')!
    expect(within(pending).getByText('Bia')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Aprovar Bia' }))
    await userEvent.click(screen.getByRole('button', { name: 'Rejeitar Caio' }))
    await waitFor(() => {
      expect(approved).toEqual(['m-2'])
      expect(removed).toEqual(['m-3'])
    })
  })

  it('owner: removing a member asks for confirmation', async () => {
    login()
    const removed: string[] = []
    server.use(
      http.delete(`${API}/teams/t-1/memberships/:id`, ({ params }) => {
        removed.push(String(params.id))
        return new HttpResponse(null, { status: 204 })
      }),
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
