import { QueryClientProvider } from '@tanstack/react-query'
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { createQueryClient } from '@/app/query-client'
import { routeTree } from '@/app/routeTree.gen'
import { setTokens } from '@/shared/api/tokens'
import { setLanguage } from '@/shared/i18n'
import { API, http, HttpResponse, server } from '@/test/server'

const ana = {
  id: 'acc-1',
  name: 'Ana',
  email: 'ana@example.com',
  telegram: null,
  language: 'pt-BR',
  skills: [],
  admin: true,
  status: 'verified',
  created_at: '2026-12-01T12:00:00Z',
}
const bia = { ...ana, id: 'acc-2', name: 'Bia', email: 'bia@example.com', admin: false }

function renderApp(path: string) {
  const history = createMemoryHistory({ initialEntries: [path] })
  const queryClient = createQueryClient()
  const router = createRouter({ routeTree, context: { queryClient }, history })
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return { history, queryClient }
}

function loginAs(account: typeof ana) {
  setTokens({ access_token: 'a', refresh_token: 'r' })
  server.use(http.get(`${API}/me`, () => HttpResponse.json({ account })))
}

/** Answers the accounts list, 50 a page, and returns the query of each request. */
function serveAccounts(total: () => number) {
  const requests: string[] = []
  server.use(
    http.get(`${API}/admin/accounts`, ({ request }) => {
      const { search, searchParams } = new URL(request.url)
      requests.push(search)
      const page = Number(searchParams.get('page') ?? 1)
      return HttpResponse.json({
        accounts: (page - 1) * 50 < total() ? [bia] : [],
        meta: { page, per_page: 50, total: total() },
      })
    }),
  )
  return requests
}

describe('Admin area', () => {
  it('opens on the accounts and searches them', async () => {
    loginAs(ana)
    const requests = serveAccounts(() => 1)
    const { history } = renderApp('/admin')

    expect(await screen.findByRole('link', { name: 'Bia' })).toHaveAttribute(
      'href',
      '/admin/accounts/acc-2',
    )
    await userEvent.type(screen.getByRole('textbox', { name: 'Buscar contas' }), 'bia{Enter}')

    await waitFor(() => expect(requests).toEqual(['', '?q=bia']))
    expect(history.location.search).toBe('?q=bia')
    expect(screen.getByRole('textbox', { name: 'Buscar contas' })).toHaveFocus()
  })

  it('goes back to the last page that has accounts', async () => {
    loginAs(ana)
    serveAccounts(() => 50)
    const { history } = renderApp('/admin/accounts?page=2')

    expect(await screen.findByRole('link', { name: 'Bia' })).toBeInTheDocument()
    expect(history.location.search).toBe('')
  })

  it('lists the teams with their jam and owner', async () => {
    loginAs(ana)
    server.use(
      http.get(`${API}/admin/teams`, () =>
        HttpResponse.json({
          teams: [
            {
              id: 't-1',
              slug: 'pixel-pirates',
              name: 'Pixel Pirates',
              closed: true,
              skills: [],
              members_count: 3,
              owner: bia,
              event: { id: 'jam-1', slug: 'jam-de-verao', name: 'Jam de Verão' },
              created_at: '2026-12-21T12:00:00Z',
            },
          ],
          meta: { page: 1, per_page: 50, total: 1 },
        }),
      ),
    )
    renderApp('/admin/teams')

    expect(
      await screen.findByRole('row', { name: /Pixel Pirates.*Jam de Verão/ }),
    ).toHaveTextContent('bia@example.com')
  })

  it('refreshes the list when the company was already deleted by someone else', async () => {
    loginAs(ana)
    let companies = [{ id: 'c-1', name: 'Indie Studio', email: null, url: null }]
    server.use(
      http.get(`${API}/admin/companies`, () => HttpResponse.json({ companies })),
      http.delete(`${API}/admin/companies/c-1`, () => {
        companies = []
        return HttpResponse.json({ error: 'Não encontrado' }, { status: 404 })
      }),
    )
    renderApp('/admin/companies')

    await userEvent.click(await screen.findByRole('button', { name: 'Excluir Indie Studio' }))
    await userEvent.click(screen.getByRole('button', { name: 'Excluir' }))

    expect(await screen.findByText('Nenhuma empresa cadastrada.')).toBeInTheDocument()
  })

  it('leaves the page of an account that someone else already deleted', async () => {
    loginAs(ana)
    serveAccounts(() => 1)
    server.use(
      http.get(`${API}/admin/accounts/acc-2`, () =>
        HttpResponse.json({ account: { ...bia, memberships: [] } }),
      ),
      http.delete(`${API}/admin/accounts/acc-2`, () =>
        HttpResponse.json({ error: 'Não encontrado' }, { status: 404 }),
      ),
    )
    const { history } = renderApp('/admin/accounts/acc-2')

    await userEvent.click(await screen.findByRole('button', { name: 'Excluir conta' }))
    await userEvent.click(screen.getByRole('button', { name: 'Excluir conta' }))

    await waitFor(() => expect(history.location.pathname).toBe('/admin/accounts'))
  })

  it('says the account is gone when a refresh no longer finds it', async () => {
    loginAs(ana)
    server.use(
      http.get(`${API}/admin/accounts/acc-2`, () =>
        HttpResponse.json({ account: { ...bia, memberships: [] } }),
      ),
    )
    const { queryClient } = renderApp('/admin/accounts/acc-2')
    expect(await screen.findByRole('heading', { name: 'Bia' })).toBeInTheDocument()

    server.use(
      http.get(`${API}/admin/accounts/acc-2`, () =>
        HttpResponse.json({ error: 'Não encontrado' }, { status: 404 }),
      ),
    )
    void queryClient.invalidateQueries({ queryKey: ['admin'] })

    expect(await screen.findByRole('heading', { name: 'Conta não encontrada' })).toBeInTheDocument()
  })

  it('opens once the account is made admin', async () => {
    loginAs(bia)
    serveAccounts(() => 1)
    const { queryClient } = renderApp('/admin/accounts')
    await screen.findByRole('heading', { name: 'Só administradores podem ver a administração' })

    loginAs({ ...bia, admin: true })
    void queryClient.invalidateQueries({ queryKey: ['me'] })

    expect(await screen.findByRole('textbox', { name: 'Buscar contas' })).toBeInTheDocument()
  })

  it('keeps the tabs and says why when a list cannot be loaded', async () => {
    loginAs(ana)
    server.use(
      http.get(`${API}/admin/groups`, () =>
        HttpResponse.json({ error: 'Acesso negado' }, { status: 403 }),
      ),
    )
    renderApp('/admin/groups')

    expect(await screen.findByText('Acesso negado')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Contas' })).toBeInTheDocument()
  })

  it('says so when an account does not exist', async () => {
    loginAs(ana)
    server.use(
      http.get(`${API}/admin/accounts/nenhuma`, () =>
        HttpResponse.json({ error: 'Não encontrado' }, { status: 404 }),
      ),
    )
    renderApp('/admin/accounts/nenhuma')

    expect(await screen.findByRole('heading', { name: 'Conta não encontrada' })).toBeInTheDocument()
  })

  it('shows its texts in the site language', async () => {
    setLanguage('en')
    loginAs({ ...ana, language: 'en' })
    serveAccounts(() => 1)
    renderApp('/admin/accounts')

    expect(await screen.findByRole('textbox', { name: 'Search accounts' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Companies' })).toBeInTheDocument()
    expect(screen.getByText('12/1/2026')).toBeInTheDocument()
  })

  it('keeps accounts that are not admin out, without asking the API', async () => {
    loginAs(bia)
    const requests = serveAccounts(() => 1)
    renderApp('/admin/accounts')

    expect(
      await screen.findByRole('heading', { name: 'Só administradores podem ver a administração' }),
    ).toBeInTheDocument()
    expect(requests).toEqual([])

    act(() => setTokens(null))
    expect(
      screen.getByRole('heading', { name: 'Só administradores podem ver a administração' }),
    ).toBeInTheDocument()
  })

  it('sends visitors to log in', async () => {
    const { history } = renderApp('/admin')

    await waitFor(() => expect(history.location.pathname).toBe('/login'))
  })
})
