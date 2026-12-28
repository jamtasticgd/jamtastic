import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithRouter } from '@/test/render'
import { Footer } from './footer'

describe('Footer', () => {
  it('says the project is open source and links to both repositories', async () => {
    renderWithRouter(<Footer />)

    expect(await screen.findByText(/projeto de código aberto/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Site no GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/jamtasticgd/jamtastic',
    )
    expect(screen.getByRole('link', { name: 'API no GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/jamtasticgd/jamtastic-api',
    )
  })
})
