# CLAUDE.md

Jamtastic frontend: Vite + React 19 + TanStack Router/Query, talking to the Rails API in `jamtasticgd/jamtastic-api` (contract in its `docs/api.md`). The site is in Portuguese (pt-BR, the default), English and Spanish: UI text lives in `src/shared/i18n/locales/`, in every language, and components show it with `t()`. See README.md, "Idiomas".

## Architecture

Feature-Sliced Design; the full rules and the "where does it go" table are in README.md, "Arquitetura". In short:

- Layers, imports only go down: `app → pages → widgets → features → entities → shared`.
- No slice imports another slice of its own layer. Compose them in the layer above, passing data as props.
- Import a slice through its `index.ts` (`@/entities/team`); inside a slice use relative paths.
- Segments inside a slice: `ui/`, `model/`, `api/`. Reads (`queryOptions`) live in the entity; mutations live in the feature.
- Route files in `src/app/routes/` validate the URL, load data and render one page or feature component. No product UI there.
- `eslint.config.js` enforces all of this; when a rule changes, change the config and the README section together.

## Commands

`npm run dev`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.
