import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { setTokens } from '@/shared/api/tokens'
import type { AdminAccountDetail } from '@/entities/account'
import { renderWithRouter } from '@/test/render'
import { API, http, HttpResponse, server } from '@/test/server'
import { AdminAccountPage } from './account-page'

const event = {
  id: 'jam-1',
  slug: 'jam-de-verao',
  name: 'Jam de Verão',
  starts_at: '2026-01-01T00:00:00Z',
  ends_at: '2099-01-01T00:00:00Z',
}

function account(overrides: Partial<AdminAccountDetail> = {}): AdminAccountDetail {
  return {
    id: 'acc-1',
    name: 'Ana Souza',
    email: 'ana@example.com',
    telegram: 'ana_jam',
    language: 'pt-BR',
    skills: ['code'],
    admin: false,
    status: 'verified',
    created_at: '2026-12-01T12:00:00Z',
    memberships: [
      {
        id: 'm-1',
        kind: 'admin',
        approved: true,
        created_at: '2026-12-02T12:00:00Z',
        team: { id: 't-1', name: 'Pixel Pirates', event },
      },
      {
        id: 'm-2',
        kind: 'member',
        approved: false,
        created_at: '2026-12-03T12:00:00Z',
        team: { id: 't-2', name: 'Lua de Papel', event },
      },
    ],
    ...overrides,
  }
}

describe('AdminAccountPage', () => {
  it('shows the contact details and the teams with their state', async () => {
    renderWithRouter(<AdminAccountPage account={account()} />)
    expect(await screen.findByRole('heading', { name: 'Ana Souza' })).toBeInTheDocument()
    expect(screen.getByText('ana@example.com')).toBeInTheDocument()
    expect(screen.getByText('ana_jam')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Pixel Pirates' })).toBeInTheDocument()
    expect(screen.getAllByText('Jam de Verão')).toHaveLength(2)
    expect(screen.getByText('Aguardando aprovação')).toBeInTheDocument()
  })

  it('deletes the account after confirming, warning about the owned team', async () => {
    setTokens({ access_token: 'a', refresh_token: 'r' })
    let deleted = false
    server.use(
      http.delete(`${API}/admin/accounts/acc-1`, () => {
        deleted = true
        return new HttpResponse(null, { status: 204 })
      }),
    )
    renderWithRouter(<AdminAccountPage account={account()} />)
    await userEvent.click(await screen.findByRole('button', { name: /Excluir conta/ }))
    expect(
      screen.getByText(/O time de que a pessoa é dona também será excluído/),
    ).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: 'Excluir conta' }).at(-1)!)
    await waitFor(() => expect(deleted).toBe(true))
  })

  it('offers no delete for an admin account', async () => {
    renderWithRouter(<AdminAccountPage account={account({ admin: true })} />)
    expect(await screen.findByRole('heading', { name: /Ana Souza/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Excluir/ })).not.toBeInTheDocument()
  })
})
