import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { JamEvent } from '../model/types'
import { JamHeader } from './jam-header'

const jam: JamEvent = {
  id: 'jam-1',
  slug: 'jam-de-verao',
  name: 'Jam de Verão',
  description: null,
  theme: null,
  starts_at: '2026-12-20T00:00:00Z',
  ends_at: '2099-12-23T23:59:59Z',
  itch_io_url: null,
  teams_count: 0,
}

describe('JamHeader', () => {
  it('links to the jam on itch.io in a new tab', () => {
    render(<JamHeader jam={{ ...jam, itch_io_url: 'https://itch.io/jam/jam-de-verao' }} />)

    const link = screen.getByRole('link', { name: 'Ver a jam no itch.io' })
    expect(link).toHaveAttribute('href', 'https://itch.io/jam/jam-de-verao')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('has no itch.io link when the jam is not there', () => {
    render(<JamHeader jam={jam} />)

    expect(screen.queryByRole('link', { name: 'Ver a jam no itch.io' })).not.toBeInTheDocument()
  })
})
