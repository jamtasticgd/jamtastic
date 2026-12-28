import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { getTokens } from '@/shared/api/tokens'
import { renderWithRouter } from '@/test/render'
import { API, http, HttpResponse, server } from '@/test/server'
import { EmailRequestForm } from './email-request-form'
import { LoginForm } from './login-form'
import { SignupForm } from './signup-form'

describe('LoginForm', () => {
  it('validates required fields before calling the API', async () => {
    renderWithRouter(<LoginForm />)
    await userEvent.click(await screen.findByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText('Informe o e-mail')).toBeInTheDocument()
    expect(await screen.findByText('Informe a senha')).toBeInTheDocument()
  })

  it('stores tokens and navigates on success', async () => {
    server.use(
      http.post(`${API}/auth/login`, async ({ request }) => {
        expect(await request.json()).toEqual({ email: 'ana@example.com', password: 'secret123' })
        return HttpResponse.json({ success: 'ok', access_token: 'a', refresh_token: 'r' })
      }),
    )
    renderWithRouter(<LoginForm />)
    await userEvent.type(await screen.findByLabelText('E-mail'), 'ana@example.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'secret123')
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText('HOME')).toBeInTheDocument()
    expect(getTokens()).toEqual({ access_token: 'a', refresh_token: 'r' })
  })

  it('shows the server field error under the field', async () => {
    server.use(
      http.post(`${API}/auth/login`, () =>
        HttpResponse.json(
          { error: 'Erro', 'field-error': ['password', 'Senha incorreta'] },
          { status: 401 },
        ),
      ),
    )
    renderWithRouter(<LoginForm />)
    await userEvent.type(await screen.findByLabelText('E-mail'), 'ana@example.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'wrong')
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText('Senha incorreta')).toBeInTheDocument()
    expect(getTokens()).toBeNull()
  })
})

describe('LoginForm unverified account', () => {
  it('shows the message with a resend link carrying the email', async () => {
    server.use(
      http.post(`${API}/auth/login`, () =>
        HttpResponse.json({ error: 'Conta não verificada' }, { status: 403 }),
      ),
    )
    renderWithRouter(<LoginForm />)
    await userEvent.type(await screen.findByLabelText('E-mail'), 'ana@example.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'secret123')
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText(/Conta não verificada/)).toBeInTheDocument()
    const links = screen.getAllByRole('link', { name: 'Reenviar instruções de confirmação' })
    expect(links.some((l) => l.getAttribute('href')?.includes('email=ana%40example.com'))).toBe(
      true,
    )
  })
})

describe('LoginForm layout', () => {
  it('links to sign-up, forgot-password and resend-verification, with no remember-me', async () => {
    renderWithRouter(<LoginForm />)
    expect(await screen.findByRole('link', { name: 'Não tenho uma conta' })).toHaveAttribute(
      'href',
      '/signup',
    )
    expect(screen.getByRole('link', { name: 'Esqueceu sua senha?' })).toHaveAttribute(
      'href',
      '/forgot-password',
    )
    expect(
      screen.getByRole('link', { name: 'Não recebeu instruções de confirmação?' }),
    ).toHaveAttribute('href', '/resend-verification')
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
  })
})

describe('EmailRequestForm', () => {
  it.each([['/auth/reset-password-request'], ['/auth/verify-account-resend']])(
    'posts the email to %s',
    async (endpoint) => {
      let body: unknown
      server.use(
        http.post(`${API}${endpoint}`, async ({ request }) => {
          body = await request.json()
          return HttpResponse.json({ success: 'ok' })
        }),
      )
      renderWithRouter(
        <EmailRequestForm title="T" description="D" endpoint={endpoint} successMessage="Enviado" />,
      )
      await userEvent.type(await screen.findByLabelText('E-mail'), 'ana@example.com')
      await userEvent.click(screen.getByRole('button', { name: 'Reenviar instruções de uso' }))
      expect(await screen.findByText('Enviado')).toBeInTheDocument()
      expect(body).toEqual({ email: 'ana@example.com' })
    },
  )
})

describe('SignupForm', () => {
  it('rejects short passwords client-side', async () => {
    renderWithRouter(<SignupForm />)
    await userEvent.type(await screen.findByLabelText('Nome'), 'Ana')
    await userEvent.type(screen.getByLabelText('E-mail'), 'ana@example.com')
    await userEvent.type(screen.getByLabelText('Senha'), '123')
    await userEvent.click(screen.getByRole('button', { name: 'Cadastrar' }))
    expect(
      await screen.findByText('A senha precisa ter pelo menos 8 caracteres'),
    ).toBeInTheDocument()
  })

  it('rejects a confirmation that does not match the password', async () => {
    renderWithRouter(<SignupForm />)
    await userEvent.type(await screen.findByLabelText('Nome'), 'Ana')
    await userEvent.type(screen.getByLabelText('E-mail'), 'ana@example.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'secret123')
    await userEvent.type(screen.getByLabelText('Confirme sua senha'), 'secret124')
    await userEvent.click(screen.getByRole('button', { name: 'Cadastrar' }))
    expect(await screen.findByText('As senhas não conferem')).toBeInTheDocument()
  })

  it('posts the account with selected skills and shows the confirmation', async () => {
    let body: unknown
    server.use(
      http.post(`${API}/auth/create-account`, async ({ request }) => {
        body = await request.json()
        return HttpResponse.json({ success: 'ok' })
      }),
    )
    renderWithRouter(<SignupForm />)
    await userEvent.type(await screen.findByLabelText('Nome'), 'Ana')
    await userEvent.type(screen.getByLabelText('E-mail'), 'ana@example.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'secret123')
    await userEvent.type(screen.getByLabelText('Confirme sua senha'), 'secret123')
    await userEvent.click(await screen.findByRole('button', { name: /Programação/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Cadastrar' }))
    expect(await screen.findByText('Confirme seu e-mail')).toBeInTheDocument()
    expect(body).toEqual({
      name: 'Ana',
      email: 'ana@example.com',
      password: 'secret123',
      skills: ['code'],
      language: 'pt-BR',
    })
  })

  it('maps 422 errors onto the email field', async () => {
    server.use(
      http.post(`${API}/auth/create-account`, () =>
        HttpResponse.json(
          { error: 'Erro', 'field-error': ['email', 'já está em uso'] },
          { status: 422 },
        ),
      ),
    )
    renderWithRouter(<SignupForm />)
    await userEvent.type(await screen.findByLabelText('Nome'), 'Ana')
    await userEvent.type(screen.getByLabelText('E-mail'), 'ana@example.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'secret123')
    await userEvent.type(screen.getByLabelText('Confirme sua senha'), 'secret123')
    await userEvent.click(screen.getByRole('button', { name: 'Cadastrar' }))
    await waitFor(() => expect(screen.getByText('já está em uso')).toBeInTheDocument())
  })
})
