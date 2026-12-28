import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Account } from '@/entities/account'
import { renderWithRouter } from '@/test/render'
import { NewJamPage } from './new-jam-page'

const me: Account = {
  id: 'acc-1',
  name: 'Ana',
  email: 'ana@example.com',
  telegram: null,
  language: 'pt-BR',
  skills: [],
  admin: false,
}

describe('NewJamPage', () => {
  it('tells accounts that are not admin they cannot create jams', async () => {
    renderWithRouter(<NewJamPage me={me} />)

    expect(
      await screen.findByRole('heading', { name: 'Só administradores podem criar jams' }),
    ).toBeInTheDocument()
    expect(screen.queryByLabelText('Link da jam no itch.io')).not.toBeInTheDocument()
  })

  it('shows the jam form to admins', async () => {
    renderWithRouter(<NewJamPage me={{ ...me, admin: true }} />)

    expect(await screen.findByRole('heading', { name: 'Nova jam' })).toBeInTheDocument()
    expect(screen.getByLabelText('Link da jam no itch.io')).toBeInTheDocument()
  })
})
