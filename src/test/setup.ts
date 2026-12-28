import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { resetTokenCache } from '@/shared/api/tokens'
import { DEFAULT_LANGUAGE, setLanguage } from '@/shared/i18n'
import { server } from './server'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  cleanup()
  server.resetHandlers()
  localStorage.clear()
  resetTokenCache()
  setLanguage(DEFAULT_LANGUAGE)
  localStorage.clear()
})
afterAll(() => server.close())

window.scrollTo = () => {}
