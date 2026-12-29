# Jamtastic

Frontend do Jamtastic, a plataforma para formar times de game jam. Consome a API em
[jamtastic-api](https://github.com/jamtasticgd/jamtastic-api) (Rails 8.1 + Rodauth JWT).

## Stack

- Vite 8, React 19, TypeScript (strict)
- TanStack Router (rotas baseadas em arquivos) e TanStack Query
- Tailwind CSS v4, componentes próprios com Radix UI, lucide-react e sonner
- react-hook-form + zod
- i18next e react-i18next
- Cliente de API baseado em `fetch` (`src/shared/api/client.ts`) com refresh automático de token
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

## Arquitetura

O código segue o Feature-Sliced Design: camadas empilhadas, e cada uma só importa as de baixo.

```
src/
  app/        bootstrap, router, query client e as rotas (app/routes/, arquivos do TanStack Router)
  pages/      uma pasta por tela (board, team, new-team, jams, new-jam, edit-jam, my-teams, account), admin (as telas da administração) e app-shell, a moldura de todas
  widgets/    blocos que juntam features e aparecem em duas ou mais páginas (ainda vazio)
  features/   uma ação do usuário cada: auth, profile, team-editor, team-membership, jam-editor, admin (exclusões)
  entities/   os substantivos do domínio e seus dados: account, skill, jam, team, itch-io, company, group
  shared/     sem regra de negócio: ui/ (botões, inputs...), api/ (cliente, tokens, sessão), lib/, i18n/ (textos)
  test/       setup do Vitest, servidor MSW e helper de render
```

```
app → pages → widgets → features → entities → shared
```

- **Só para baixo.** `entities/` nunca importa `features/`; `shared/` não importa nenhuma camada.
- **Fatias isoladas.** Uma feature não importa outra feature, nem uma entity outra entity. Quando
  duas se encontram, a camada de cima lê as duas e passa uma para a outra por props.
- **API pública.** Cada fatia exporta o que oferece no seu `index.ts`; de fora, importe
  `@/entities/team`, nunca `@/entities/team/api/teams`. Dentro da fatia, use caminhos relativos.
- **Segmentos.** Dentro de uma fatia: `ui/` (componentes), `model/` (tipos e regras), `api/`
  (queries e mutations do TanStack Query). Leituras ficam na entity; mutations, na feature.
- **Rotas finas.** Um arquivo em `app/routes/` valida a URL, carrega os dados no `loader` e
  renderiza uma página ou o componente de uma feature. A interface não fica na rota.

### Onde colocar

| O que você está fazendo                                   | Onde                      |
| --------------------------------------------------------- | ------------------------- |
| Tela que junta várias features (o quadro de times)        | `pages/<tela>`            |
| Peça usada por uma página só                              | arquivo privado da página |
| Ação do usuário com sua UI e mutation (entrar em um time) | `features/<ação>`         |
| Tipo, query e componentes de exibição de um substantivo   | `entities/<substantivo>`  |
| Botão, input, cliente HTTP, `cn()`                        | `shared/`                 |

O ESLint (`no-restricted-imports` em `eslint.config.js`) aplica essas regras aos `import`
estáticos de `src/`: `npm run lint` falha em qualquer um fora delas. `import()` dinâmico,
`vi.mock` e os helpers de `src/test/` ficam de fora.

## Idiomas

O site existe em português (`pt-BR`, o padrão), inglês e espanhol, com `i18next`.

- Os textos da interface ficam em `src/shared/i18n/locales/`, um arquivo por idioma. `pt-BR.ts`
  define o formato: o typecheck falha se faltar uma chave nos outros, e o ESLint se um texto for
  escrito direto no JSX, em atributos como `label` ou em um `toast`. Outros casos (um ternário, uma
  mensagem do zod) dependem da revisão.
- Em componentes use `useTranslation()`; fora deles (schemas do zod, cliente HTTP), `i18n.t()` na
  hora de mostrar a mensagem, nunca ao carregar o módulo.
- O site começa em português. A escolha no rodapé fica no navegador e, para quem está logado, também
  na conta (`account.language`), que vale em qualquer aparelho e define o idioma dos e-mails.
- Mensagens de erro da API e nomes das habilidades vêm traduzidos dela: o cliente envia o idioma no
  cabeçalho `X-Locale`.
- O que as pessoas escrevem (nomes, descrições, temas) não é traduzido.

## Autenticação

Os tokens (`access_token` e `refresh_token`) ficam no `localStorage`. Em um `401`, o cliente chama
`/auth/jwt-refresh` uma única vez (compartilhada entre requisições concorrentes), guarda o novo par
e refaz a requisição. Se o refresh falhar, a sessão é encerrada e o usuário volta para `/login`.

## Deploy

`npm run build` gera `dist/`, um site estático. Configure o servidor para responder `index.html`
em qualquer rota (SPA fallback).

## Licença

O código é aberto, sob a [licença MIT](LICENSE).

O logo e os ícones do Jamtastic não fazem parte dessa licença, e seu uso depende de autorização:
`public/favicon.ico`, `public/logo192.png`, `public/logo512.png` e
`public/images/jamtastic-white-logo.png`. Veja [NOTICE](NOTICE).
