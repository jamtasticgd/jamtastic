import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { setTokens } from '@/shared/api/tokens'
import type { AdminTeamDetail } from '@/entities/team'
import { renderWithRouter } from '@/test/render'
import { API, http, HttpResponse, server } from '@/test/server'
import { AdminTeamPage } from './team-page'

const owner = { id: 'acc-1', name: 'Ana', email: 'ana@example.com', telegram: 'ana_jam' }
const bia = { id: 'acc-2', name: 'Bia', email: 'bia@example.com', telegram: null }

const team: AdminTeamDetail = {
  id: 't-1',
  name: 'Pixel Pirates',
  slug: 'pixel-pirates',
  closed: false,
  event: {
    id: 'jam-1',
    slug: 'jam-de-verao',
    name: 'Jam de Verão',
    starts_at: '2026-01-01T00:00:00Z',
    ends_at: '2099-01-01T00:00:00Z',
  },
  description: 'Um time de piratas.',
  approve_new_members: true,
  skills: ['art'],
  members_count: 1,
  owner,
  created_at: '2026-12-01T12:00:00Z',
  members: [
    {
      id: 'm-1',
      kind: 'admin',
      approved: true,
      created_at: '2026-12-01T12:00:00Z',
      account: owner,
    },
    {
      id: 'm-2',
      kind: 'member',
      approved: false,
      created_at: '2026-12-02T12:00:00Z',
      account: bia,
    },
  ],
}

describe('AdminTeamPage', () => {
  it('lists every member with contact details, pending ones included', async () => {
    renderWithRouter(<AdminTeamPage team={team} />)
    expect(await screen.findByRole('heading', { name: 'Pixel Pirates' })).toBeInTheDocument()
    expect(screen.getByText(/ana@example.com · Telegram: ana_jam/)).toBeInTheDocument()
    expect(screen.getByText('bia@example.com')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver página do time' })).toHaveAttribute(
      'href',
      '/jams/jam-de-verao/teams/pixel-pirates',
    )
    expect(screen.getByText('Aguardando aprovação')).toBeInTheDocument()
  })

  it('removes a member but never the owner', async () => {
    setTokens({ access_token: 'a', refresh_token: 'r' })
    let removed = false
    server.use(
      http.delete(`${API}/admin/teams/t-1/memberships/m-2`, () => {
        removed = true
        return new HttpResponse(null, { status: 204 })
      }),
    )
    renderWithRouter(<AdminTeamPage team={team} />)
    expect(await screen.findByRole('button', { name: 'Remover Bia' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Remover Ana' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Remover Bia' }))
    await userEvent.click(screen.getByRole('button', { name: 'Remover' }))
    await waitFor(() => expect(removed).toBe(true))
  })

  it('deletes the team after confirming', async () => {
    setTokens({ access_token: 'a', refresh_token: 'r' })
    let deleted = false
    server.use(
      http.delete(`${API}/admin/teams/t-1`, () => {
        deleted = true
        return new HttpResponse(null, { status: 204 })
      }),
    )
    renderWithRouter(<AdminTeamPage team={team} />)
    await userEvent.click(await screen.findByRole('button', { name: /Excluir time/ }))
    await userEvent.click(screen.getAllByRole('button', { name: 'Excluir time' }).at(-1)!)
    await waitFor(() => expect(deleted).toBe(true))
  })
})
