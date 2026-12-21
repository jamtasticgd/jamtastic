# Jamtastic

Frontend do Jamtastic, a plataforma para formar times de game jam. Consome a API em
[jamtastic-api](https://github.com/jamtasticgd/jamtastic-api) (Rails 8.1 + Rodauth JWT).

## Stack

- Vite 8, React 19, TypeScript (strict)
- TanStack Router (rotas baseadas em arquivos) e TanStack Query
- Tailwind CSS v4, componentes próprios com Radix UI, lucide-react e sonner
- react-hook-form + zod
- Cliente de API baseado em `fetch` (`src/lib/api.ts`) com refresh automático de token
- Vitest, Testing Library e MSW
- ESLint (flat config, typescript-eslint, react-hooks) e Prettier

## Começando

Requer Node 24 (veja `.tool-versions`).

```sh
npm install
cp .env.example .env   # ajuste VITE_API_URL se necessário
npm run dev
```

A API precisa estar rodando em `VITE_API_URL` (padrão `http://localhost:3000`). Os links de
verificação de conta e redefinição de senha enviados pela API apontam para `/verify-account?key=`
e `/reset-password?key=` deste app.

## Variáveis de ambiente

| Variável       | Descrição                 | Exemplo                 |
| -------------- | ------------------------- | ----------------------- |
| `VITE_API_URL` | URL base da API (sem `/`) | `http://localhost:3000` |

## Scripts

| Comando             | O que faz                     |
| ------------------- | ----------------------------- |
| `npm run dev`       | Servidor de desenvolvimento   |
| `npm run build`     | Typecheck e build de produção |
| `npm run preview`   | Serve o build localmente      |
| `npm run lint`      | ESLint                        |
| `npm run typecheck` | `tsc --noEmit`                |
| `npm test`          | Testes (Vitest)               |
| `npm run format`    | Prettier                      |

## Estrutura

```
src/
  routes/       rotas (arquivos); routeTree.gen.ts é gerado pelo plugin do Vite
  components/   ui/ (botões, inputs...), auth/, account/, teams/
  lib/          api.ts (cliente), tokens.ts, auth.ts, queries.ts, tipos
  test/         setup do Vitest, servidor MSW e helper de render
```

## Autenticação

Os tokens (`access_token` e `refresh_token`) ficam no `localStorage`. Em um `401`, o cliente chama
`/auth/jwt-refresh` uma única vez (compartilhada entre requisições concorrentes), guarda o novo par
e refaz a requisição. Se o refresh falhar, a sessão é encerrada e o usuário volta para `/login`.

## Deploy

`npm run build` gera `dist/`, um site estático. Configure o servidor para responder `index.html`
em qualquer rota (SPA fallback).
