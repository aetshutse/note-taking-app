# Note Taking App

A browser-based Markdown note-taking application built with React, TypeScript, Vite, and an Express REST API. It keeps user notes local to the browser while routing on-demand AI summarization requests through a rate-limited server-side proxy so provider credentials never reach the client.

**[Demo](./docs/notes-demo.gif)** · **[Project Guide](./docs/PROJECT_GUIDE.md)** · **[Live Demo](https://note-taking-app-delta-navy.vercel.app/)**

<p align="center">
  <img src="./docs/notes-demo.gif" alt="Note Taking App workspace demo" width="640" />
</p>

## Key Features

- **Markdown Note Authoring & Lifecycle:** Create, view, edit, favourite, soft-delete, restore, and permanently delete Markdown notes rendered via `react-markdown`, with client-side routes for `/`, `/favourites`, `/deleted`, `/new`, `/:id`, and `/:id/edit`.
- **Normalized Tag Management:** Create case-insensitively deduplicated tags inline from filters or forms, and rename or delete tags globally through a modal while cleaning removed tag IDs from stored notes.
- **Multi-Criteria Filtering & Prefill:** Filter notes by case-insensitive title substring and required multi-tag intersection; clicking **New Note** carries active filter values into `/new` via router state.
- **Opt-In Server-Proxied AI Summaries:** Request a Markdown summary on any note detail view with an explicit data-sharing notice and automatic `AbortController` cancellation on navigation.
- **Single-Origin Production Serving:** Express serves compiled Vite static assets (`dist/`) alongside `/api/*` endpoints with SPA history fallback and explicit JSON `404` responses for unknown `/api` paths.

## Architecture & Tech Stack

Notes and tags are persisted only in browser `localStorage` under normalized `NOTES` (storing `tagIds`, `isFavorite`, and `isDeleted`) and `TAGS` keys, joined in memory via `useMemo` in `src/hooks/useNotesStore.ts`. The Express backend is stateless and stores no user notes or generated summaries: it exists to keep `AI_KEY` server-side, enforce JSON payload/field bounds and per-IP rate limits on `POST /api/summarize`, wrap user content in an untrusted-data system prompt, and sanitize upstream provider errors before responding to the browser. See [docs/PROJECT_GUIDE.md](./docs/PROJECT_GUIDE.md) for the full source map and data flow.

- **Frontend / UI:** React 19, TypeScript 6, Vite 8 (with `babel-plugin-react-compiler`), React Router 7, Bootstrap 5 / React-Bootstrap, `react-markdown`, `react-select`
- **Backend / Core:** Node.js (`>=22.12.0`), Express 5, `express-rate-limit`
- **Database / Storage:** Browser `localStorage` (client-only persistence; stateless API server)
- **Integrations:** `openai` Node SDK targeting an OpenAI-compatible Chat Completions API (defaults to Groq `https://api.groq.com/openai/v1`)

## Getting Started

### Prerequisites

- Node.js `>=22.12.0` (enforced via `engines.node` in `package.json`)
- `npm`
- An API key for Groq or another OpenAI-compatible provider (optional; only required to use `/api/summarize`)

### Local Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/aetshutse/note-taking-app.git
   cd note-taking-app
   ```
2. Install locked dependencies:
   ```bash
   npm ci
   ```
3. Configure environment variables (optional for core note CRUD; required for live AI summaries):
   ```bash
   cp .env.example .env
   ```
   - `AI_KEY`: Server-side API key for the OpenAI-compatible provider (never exposed to frontend code).
   - `AI_MODEL`: Model ID requested for chat completions (example in `.env.example`: `openai/gpt-oss-20b`).
   - `AI_URL`: Base URL for the provider endpoint (optional; defaults to `https://api.groq.com/openai/v1`).
   - `PORT`: HTTP listener port for Express (`1`–`65535`; optional, defaults to `3001`).
4. Run locally in development (two terminals — Vite on `http://localhost:5173` proxies `/api` to Express on `http://localhost:3001`):
   ```bash
   npm run dev:server
   npm run dev
   ```
   Or build and run the single-origin production server on `http://localhost:3001`:
   ```bash
   npm run build
   npm start
   ```

## API / Usage Overview

| Method | Endpoint | Purpose | Limits / Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Service readiness and health check | Returns `200 {"status":"ok"}`; requires no AI credentials |
| `POST` | `/api/summarize` | Accepts `{ "title", "markdown" }` and returns `{ "summary" }` | `64kb` JSON parser cap (`413`); trimmed non-empty `title <= 200` chars and `markdown <= 40,000` chars (`400`); `10` req / `15` min per IP (`429`); `30s` provider timeout, `1` retry; returns `503` if unconfigured or generic `502` on provider failure |

## Checks & Testing

- `npm test` — Runs `node --test server/*.test.js` using local dependency injection (`server/app.test.js`), a serverless handler harness (`server/vercel.test.js`), and a loopback `node:http` mock OpenAI server (`server/ai.test.js`) to verify health/404 routes, validation bounds, `400`/`413`/`429`/`502`/`503` error handling, Bearer auth headers, and the prompt-injection system message without live API keys or paid requests.
- `npm run lint` — Runs ESLint 10 across frontend `.ts`/`.tsx` modules and backend `server/**/*.js` / `api/**/*.js` files (`@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`).
- `npm run build` — Runs `tsc -b` (`verbatimModuleSyntax` type-checking) followed by `vite build` into `dist/`.

## Deployment

Configured for Vercel via [`vercel.json`](./vercel.json) and [`api/index.js`](./api/index.js): compiled Vite static assets (`dist/`) are served directly from Vercel's Edge CDN with SPA route rewrites, while `/api/*` requests (`GET /api/health` and `POST /api/summarize`) execute through the Express Node.js serverless function. Set `AI_KEY` and `AI_MODEL` (plus optional `AI_URL`, defaulting to `https://api.groq.com/openai/v1`) in Vercel Project Environment Variables. Step-by-step setup instructions are in [docs/PROJECT_GUIDE.md](./docs/PROJECT_GUIDE.md#deploy-to-vercel).

## Limitations & Future Improvements

- **Local-only browser persistence:** Notes and tags live exclusively in `localStorage` with no file export/import or server database, so clearing browser storage loses data and notes do not sync across devices.
- **Process-local rate limiting:** `express-rate-limit` uses its default in-memory store (`trust proxy: 1`), which resets across cold serverless instances or server restarts; strict global quotas would require an external store such as Upstash/Redis.
- **Ephemeral synchronous summaries:** Generated summaries are returned in one non-streaming response and held only in React state rather than streamed over SSE or optionally saved back to the note.
- **No frontend test suite or CI workflow:** Automated tests currently cover the Express API and OpenAI integration layer only, and checks are run locally rather than enforced via GitHub Actions.

## License & Attribution

Licensed under the [MIT License](./LICENSE).

- `Copyright (c) 2026 aetshutse (Backend Architecture & AI Integration)` — Express 5 API, server-side OpenAI-compatible summarization with validation/rate-limiting/prompt boundaries, automated Node mock test suite, full-width workspace layout with favourites and soft-delete views, filter-to-note prefill and inline tag creation, and Vercel CDN + serverless deployment setup.
- `Copyright (c) 2022 WebDevSimplified (Frontend Foundation)` — Initial React, TypeScript, React Router, Bootstrap, and `localStorage` CRUD note-taking frontend foundation.
