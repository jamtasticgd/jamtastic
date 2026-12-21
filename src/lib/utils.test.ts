import { describe, expect, it } from 'vitest'
import { safeRedirect } from './utils'

describe('safeRedirect', () => {
  it('keeps same-origin paths', () => {
    expect(safeRedirect('/teams/1?x=1')).toBe('/teams/1?x=1')
  })

  it.each(['//evil.com', '/\\evil.com', 'https://evil.com', 'javascript:alert(1)', undefined, 42])(
    'rejects %s',
    (target) => {
      expect(safeRedirect(target)).toBe('/')
    },
  )
})
