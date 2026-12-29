import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { setTokens } from '@/shared/api/tokens'
import { renderWithRouter } from '@/test/render'
import { API, http, HttpResponse, server } from '@/test/server'
import { Navbar } from './navbar'

describe('Navbar', () => {
  it('opens the avatar menu with profile, my teams and logout in sketch order', async () => {
    setTokens({ access_token: 'a', refresh_token: 'r' })
    server.use(
      http.get(`${API}/me`, () =>
        HttpResponse.json({ account: { id: 'acc-1', name: 'Ana', email: 'ana@example.com' } }),
      ),
    )
    renderWithRouter(<Navbar />)

    await userEvent.click(await screen.findByRole('button', { name: 'Menu do usuário, Ana' }))

    expect(screen.getAllByRole('menuitem').map((i) => i.textContent?.trim())).toEqual([
      'Meu perfil',
      'Meus times',
      'Sair',
    ])
    expect(screen.getByRole('separator')).toBeInTheDocument()
  })

  it('offers admins links to manage and create jams and to the admin area', async () => {
    setTokens({ access_token: 'a', refresh_token: 'r' })
    server.use(
      http.get(`${API}/me`, () =>
        HttpResponse.json({
          account: { id: 'acc-1', name: 'Ana', email: 'ana@example.com', admin: true },
        }),
      ),
    )
    renderWithRouter(<Navbar />)

    await userEvent.click(await screen.findByRole('button', { name: 'Menu do usuário, Ana' }))

    expect(screen.getAllByRole('menuitem').map((i) => i.textContent?.trim())).toEqual([
      'Meu perfil',
      'Meus times',
      'Gerenciar jams',
      'Nova jam',
      'Administração',
      'Sair',
    ])
  })

  it('shows login and signup for visitors', async () => {
    renderWithRouter(<Navbar />)

    expect(await screen.findByRole('link', { name: 'Entrar' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cadastrar' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Menu do usuário/ })).not.toBeInTheDocument()
  })
})
