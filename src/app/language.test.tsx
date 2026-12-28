import { QueryClientProvider } from '@tanstack/react-query'
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { createQueryClient } from '@/app/query-client'
import { routeTree } from '@/app/routeTree.gen'
import { meQuery } from '@/entities/account'
import { setTokens } from '@/shared/api/tokens'
import { currentLanguage, setLanguage, type Language } from '@/shared/i18n'
import { API, http, HttpResponse, server, skills } from '@/test/server'

function renderApp(path: string) {
  const queryClient = createQueryClient()
  const router = createRouter({
    routeTree,
    context: { queryClient },
    history: createMemoryHistory({ initialEntries: [path] }),
  })
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return { queryClient }
}

async function chooseInFooter(name: string) {
  await userEvent.click(await screen.findByRole('button', { name: /^(Idioma|Language): / }))
  await userEvent.click(await screen.findByRole('menuitemradio', { name }))
}

function loginAs(language: Language) {
  const account = {
    id: 'acc-1',
    name: 'Ana',
    email: 'ana@example.com',
    telegram: null,
    skills: [],
    admin: false,
    language,
  }
  const saved: unknown[] = []
  setTokens({ access_token: 'a', refresh_token: 'r' })
  server.use(
    http.get(`${API}/me`, () => HttpResponse.json({ account })),
    http.patch(`${API}/me`, async ({ request }) => {
      const body = (await request.json()) as { account: { language: Language } }
      saved.push(body)
      return HttpResponse.json({ account: { ...account, ...body.account } })
    }),
  )
  return saved
}

describe('Site language', () => {
  beforeEach(() => {
    server.use(
      http.get(`${API}/events`, () => HttpResponse.json({ events: [] })),
      http.get(`${API}/skills`, ({ request }) =>
        HttpResponse.json({
          skills:
            request.headers.get('X-Locale') === 'en' ? [{ code: 'art', name: 'Art' }] : skills,
        }),
      ),
    )
  })

  it('changes every text, and the skill names of the API, from the footer', async () => {
    renderApp('/signup')
    expect(await screen.findByRole('button', { name: /Arte/ })).toBeInTheDocument()

    await chooseInFooter('English')

    expect(screen.getByRole('heading', { name: 'Sign up' })).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: /Art$/ })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('en')
  })

  it('names the skills in the new language when it changes while they load', async () => {
    let answerInPortuguese = () => {}
    const waiting = new Promise<void>((resolve) => (answerInPortuguese = resolve))
    server.use(
      http.get(`${API}/skills`, async ({ request }) => {
        if (request.headers.get('X-Locale') === 'en')
          return HttpResponse.json({ skills: [{ code: 'art', name: 'Art' }] })
        await waiting
        return HttpResponse.json({ skills })
      }),
    )
    renderApp('/signup')

    await chooseInFooter('English')
    answerInPortuguese()

    expect(await screen.findByRole('button', { name: /Art$/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Programação/ })).not.toBeInTheDocument()
  })

  it("uses the account's language after logging in", async () => {
    loginAs('es')
    renderApp('/')

    expect(await screen.findByText('Todavía no hay ninguna jam. ¡Vuelve pronto!')).toBeVisible()
  })

  it('saves the choice on the account of who is logged in', async () => {
    const saved = loginAs('pt-BR')
    renderApp('/')
    await screen.findByRole('button', { name: 'Menu do usuário, Ana' })

    await chooseInFooter('English')

    expect(await screen.findByRole('button', { name: 'User menu, Ana' })).toBeInTheDocument()
    await waitFor(() => expect(saved).toEqual([{ account: { language: 'en' } }]))
    expect(currentLanguage()).toBe('en')
  })
})

describe('Language menu in the footer', () => {
  beforeEach(() => {
    server.use(http.get(`${API}/events`, () => HttpResponse.json({ events: [] })))
  })

  it('marks the current language and works with the keyboard', async () => {
    setLanguage('es')
    renderApp('/')
    const button = await screen.findByRole('button', { name: 'Idioma: Español' })

    button.focus()
    await userEvent.keyboard('{Enter}')
    expect(await screen.findByRole('menuitemradio', { name: 'Español' })).toBeChecked()
    expect(screen.getByRole('menuitemradio', { name: 'English' })).not.toBeChecked()
    await userEvent.keyboard('{ArrowDown}{Enter}')

    const renamed = await screen.findByRole('button', { name: 'Language: English' })
    await waitFor(() => expect(renamed).toHaveFocus())
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('saves nothing when the current language is chosen again', async () => {
    const saved = loginAs('pt-BR')
    renderApp('/')
    await screen.findByRole('button', { name: 'Menu do usuário, Ana' })

    await chooseInFooter('Português')
    await chooseInFooter('English')

    await waitFor(() => expect(saved).toEqual([{ account: { language: 'en' } }]))
  })
})

describe('Choosing a language that cannot be saved', () => {
  it('goes back to the language of the account and says why', async () => {
    server.use(http.get(`${API}/events`, () => HttpResponse.json({ events: [] })))
    loginAs('pt-BR')
    server.use(
      http.patch(`${API}/me`, () => HttpResponse.json({ error: 'Sem conexão' }, { status: 500 })),
    )
    renderApp('/')
    await screen.findByRole('button', { name: 'Menu do usuário, Ana' })

    await chooseInFooter('English')

    expect(await screen.findByText('Sem conexão')).toBeInTheDocument()
    expect(currentLanguage()).toBe('pt-BR')
  })
})

describe('Choosing a language while the account refreshes', () => {
  it('keeps the choice when the older answer arrives late', async () => {
    server.use(http.get(`${API}/events`, () => HttpResponse.json({ events: [] })))
    server.use(http.get(`${API}/skills`, () => HttpResponse.json({ skills })))
    loginAs('pt-BR')
    const { queryClient } = renderApp('/')
    await screen.findByRole('button', { name: 'Menu do usuário, Ana' })
    let answer = () => {}
    const waiting = new Promise<void>((resolve) => (answer = resolve))
    const old = queryClient.getQueryData(meQuery.queryKey)
    let answered = false
    server.use(
      http.get(`${API}/me`, async () => {
        await waiting
        answered = true
        return HttpResponse.json({ account: old })
      }),
    )
    void queryClient.invalidateQueries({ queryKey: meQuery.queryKey })

    await chooseInFooter('English')
    await waitFor(() => expect(queryClient.getQueryData(meQuery.queryKey)?.language).toBe('en'))
    answer()
    await waitFor(() => expect(answered).toBe(true))
    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(currentLanguage()).toBe('en')
  })
})

describe('Language of a new account', () => {
  it.each([
    ['pt-BR', 'Idioma', 'Português'],
    ['es', 'Idioma', 'Español'],
  ] as const)('starts as the site language, %s', async (language, label, name) => {
    setLanguage(language)
    renderApp('/signup')

    const field = await screen.findByRole('combobox', { name: label })
    expect(field).toHaveDisplayValue(name)
  })

  it('keeps what was picked when the site changes language', async () => {
    renderApp('/signup')
    const field = await screen.findByRole('combobox', { name: 'Idioma' })

    await userEvent.selectOptions(field, 'Español')
    await chooseInFooter('English')

    expect(await screen.findByRole('heading', { name: 'Sign up' })).toBeInTheDocument()
    expect(field).toHaveDisplayValue('Español')
  })

  it('keeps a pick that matches the language the form opened with', async () => {
    renderApp('/signup')
    const field = await screen.findByRole('combobox', { name: 'Idioma' })

    await userEvent.selectOptions(field, 'Español')
    await chooseInFooter('English')
    await userEvent.selectOptions(field, 'Português')

    expect(field).toHaveDisplayValue('Português')
  })

  it('follows the site language until one is picked', async () => {
    renderApp('/signup')
    const field = await screen.findByRole('combobox', { name: 'Idioma' })

    await chooseInFooter('English')

    await waitFor(() => expect(field).toHaveDisplayValue('English'))
  })
})
