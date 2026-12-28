import { afterEach, describe, expect, it, vi } from 'vitest'
import { api } from '@/shared/api/client'
import { setTokens } from '@/shared/api/tokens'
import { API, http, HttpResponse, server } from '@/test/server'
import { currentLanguage, i18n, setLanguage } from '.'
import { en } from './locales/en'
import { es } from './locales/es'
import { ptBR } from './locales/pt-BR'

type Tree = { [key: string]: string | Tree }

function texts(tree: Tree, path = ''): [string, string][] {
  return Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'string'
      ? [[`${path}${key}`, value] as [string, string]]
      : texts(value, `${path}${key}.`),
  )
}

/** The `{{values}}` and `<tags>` a text needs. */
const slots = (text: string) => (text.match(/\{\{\w+\}\}|<\/?\w+>/g) ?? []).sort()

describe('translations', () => {
  it.each([
    ['en', en],
    ['es', es],
  ])('%s has the same values and tags as Portuguese in every text', (_, translation) => {
    const translated = new Map(texts(translation))
    const different = texts(ptBR).filter(
      ([key, text]) => slots(text).join() !== slots(translated.get(key) ?? '').join(),
    )

    expect(different).toEqual([])
  })
})

describe('setLanguage', () => {
  afterEach(() => vi.resetModules())

  it('changes the texts and the page language', () => {
    setLanguage('es')

    expect(i18n.t('nav.myTeams')).toBe('Mis equipos')
    expect(document.documentElement.lang).toBe('es')
  })

  it('is remembered the next time the site opens', async () => {
    setLanguage('en')
    vi.resetModules()

    const reopened = await import('.')

    expect(reopened.currentLanguage()).toBe('en')
  })

  it('starts in Portuguese, whatever the browser prefers', async () => {
    localStorage.clear()
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-US')
    vi.resetModules()

    const opened = await import('.')

    expect(opened.currentLanguage()).toBe('pt-BR')
    vi.restoreAllMocks()
  })

  it('is sent to the API', async () => {
    let sent: string | null = null
    server.use(
      http.get(`${API}/events`, ({ request }) => {
        sent = request.headers.get('X-Locale')
        return HttpResponse.json({ events: [] })
      }),
    )
    setLanguage('es')

    await api('/events')

    expect(currentLanguage()).toBe('es')
    expect(sent).toBe('es')
  })

  it('does not change a request that asked for a language, even when it is retried', async () => {
    setTokens({ access_token: 'old', refresh_token: 'r' })
    const sent: (string | null)[] = []
    server.use(
      http.get(`${API}/skills`, ({ request }) => {
        sent.push(request.headers.get('X-Locale'))
        if (sent.length > 1) return HttpResponse.json({ skills: [] })
        setLanguage('es')
        return HttpResponse.json({ error: 'expired' }, { status: 401 })
      }),
      http.post(`${API}/auth/jwt-refresh`, () =>
        HttpResponse.json({ access_token: 'new', refresh_token: 'r2' }),
      ),
    )

    await api('/skills', { language: 'pt-BR' })

    expect(sent).toEqual(['pt-BR', 'pt-BR'])
  })
})
