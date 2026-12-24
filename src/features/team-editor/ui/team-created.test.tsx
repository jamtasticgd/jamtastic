import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { TeamDetail } from '@/entities/team'
import { renderWithRouter } from '@/test/render'
import { TeamCreated } from './team-created'

const team: TeamDetail = {
  id: 't-1',
  slug: 'pixel-pirates',
  name: 'Pixel Pirates',
  description: 'Um time de piratas.',
  approve_new_members: true,
  closed: false,
  skills: [],
  members_count: 1,
  owner: { id: 'acc-1', name: 'Ana' },
  event: {
    id: 'jam-1',
    slug: 'jam-de-verao',
    name: 'Jam de Verão',
    starts_at: '2026-01-01T00:00:00Z',
    ends_at: '2099-01-01T00:00:00Z',
  },
  created_at: '2026-12-21T12:00:00Z',
  members: [],
  membership: { id: 'm-1', kind: 'admin', approved: true },
}

describe('TeamCreated', () => {
  it('shows the invite link, copies it and links to the team', async () => {
    const user = userEvent.setup()
    renderWithRouter(<TeamCreated team={team} />)
    const link = `${window.location.origin}/jams/jam-de-verao/teams/pixel-pirates`

    expect(await screen.findByRole('heading', { name: 'Seu time foi criado!' })).toBeInTheDocument()
    expect(screen.getByLabelText('Convide pessoas para seu time com o link')).toHaveValue(link)
    await user.click(screen.getByRole('button', { name: /Copiar link/ }))
    await waitFor(async () => expect(await navigator.clipboard.readText()).toBe(link))
    expect(screen.getByRole('link', { name: 'Ok!' })).toHaveAttribute(
      'href',
      '/jams/jam-de-verao/teams/pixel-pirates',
    )
  })
})
