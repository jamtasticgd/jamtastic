import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { MyTeam } from '@/entities/team'
import { renderWithRouter } from '@/test/render'
import { MyTeams } from './my-teams'

function myTeam(overrides: Partial<MyTeam> = {}): MyTeam {
  return {
    id: 't-1',
    slug: 'pixel-pirates',
    name: 'Pixel Pirates',
    description: 'Um time de piratas.',
    approve_new_members: true,
    closed: false,
    skills: ['code'],
    members_count: 2,
    owner: { id: 'acc-1', name: 'Ana' },
    event: {
      id: 'jam-1',
      slug: 'jam-de-verao',
      name: 'Jam de Verão',
      starts_at: '2026-01-01T00:00:00Z',
      ends_at: '2099-01-01T00:00:00Z',
    },
    created_at: '2026-12-21T12:00:00Z',
    membership: { id: 'm-1', kind: 'admin', approved: true },
    ...overrides,
  }
}

describe('MyTeams', () => {
  it('splits owned teams from joined ones and marks pending requests', async () => {
    renderWithRouter(
      <MyTeams
        teams={[
          myTeam(),
          myTeam({
            id: 't-2',
            slug: 'bardos-do-byte',
            name: 'Bardos do Byte',
            membership: { id: 'm-2', kind: 'member', approved: true },
          }),
          myTeam({
            id: 't-3',
            slug: 'lua-de-papel',
            name: 'Lua de Papel',
            membership: { id: 'm-3', kind: 'member', approved: false },
          }),
        ]}
      />,
    )

    const owned = await screen.findByRole('region', { name: 'Criados por mim' })
    const joined = screen.getByRole('region', { name: 'Participando' })
    expect(within(owned).getByRole('link', { name: 'Visualizar Pixel Pirates' })).toHaveAttribute(
      'href',
      '/jams/jam-de-verao/teams/pixel-pirates',
    )
    expect(within(owned).queryByText('Aguardando aprovação')).not.toBeInTheDocument()
    expect(
      within(joined)
        .getAllByRole('link')
        .map((a) => a.getAttribute('aria-label')),
    ).toEqual(['Visualizar Bardos do Byte', 'Visualizar Lua de Papel'])
    expect(within(joined).getAllByText('Aguardando aprovação')).toHaveLength(1)
  })

  it('shows empty states with a way forward', async () => {
    renderWithRouter(<MyTeams teams={[]} />)

    expect(await screen.findByText('Você ainda não criou nenhum time.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Criar time/ })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: /Encontrar um time/ })).toHaveAttribute('href', '/')
  })
})
