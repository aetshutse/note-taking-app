# Project Guide

## What This App Is

This is a single-page React application for managing notes in the browser. Notes and tags are persisted in the current browser profile using `localStorage`, so they do not automatically sync to another device or browser. The note detail screen can request an AI summary through the Express API and an OpenAI-compatible provider. Notes and generated summaries are not stored on the server.

## Start, Check, And Build

Run these commands from the repository root, the folder containing `package.json`. In VS Code, choose the Command Prompt terminal profile if you prefer not to use PowerShell.

Install dependencies once:

```cmd
npm ci
```

Start the API and frontend in separate terminals from the repository root:

```cmd
npm run dev:server
```

```cmd
npm run dev
```

Open the URL printed by Vite (normally `http://localhost:5173`). Keep both terminals open while developing; stop each process with `Ctrl+C`. The API listens on port `3001` by default, or uses the port in the `PORT` environment variable when set. Vite proxies `/api` requests to the API. The health endpoint does not require AI credentials. To enable summarization locally, copy `.env.example` to `.env` and set `AI_KEY`, `AI_MODEL`, and optionally `AI_URL`; `.env` is ignored by Git. Never put provider credentials in frontend variables or commit them.

Summarization sends only the submitted note title and Markdown to the configured AI provider. The server does not save or log note content. The endpoint is limited to 10 requests per IP address per 15 minutes; this in-memory limit is a basic safeguard, not an account quota.

Other project scripts:

```cmd
npm run dev:server
npm run build
npm run lint
npm test
npm start
npm run preview
```

`npm run build` runs `tsc -b` followed by `vite build`; generated production files go in `dist`. `npm run preview` serves that build and should be run after a successful build. `npm run lint` checks the source with ESLint.

`npm run dev:server` starts the Express API and restarts it when server files change.

`npm test` runs the API validation, rate-limit, provider-failure, and mocked OpenAI-compatible integration tests. These tests do not need a real provider key or make paid model requests.

For a production-shaped local run, build and start the Express service:

```cmd
npm run build
npm start
```

Express serves both the built frontend and API on the same port. Visit `http://localhost:3001`, and verify a direct app-route refresh such as `http://localhost:3001/example-note-id` returns the app shell. Check `http://localhost:3001/api/health` for the API health response. If AI credentials are configured, the summarize endpoint can also be smoke-tested; otherwise it returns HTTP 503 without attempting a provider request. `npm start` reads `.env` when present and uses the `PORT` value supplied by the host, defaulting to `3001`.

If `package-lock.json` is present, `npm ci` installs its exact dependency versions and recreates `node_modules`. Use `npm install` if there is no lock file or when intentionally adding/updating dependencies. Do not move or commit `node_modules`; it is generated from the package files.

## Dependencies

The current runtime packages are:

- `react`, `react-dom`: UI and browser rendering (provided by the Vite React + TypeScript scaffold).
- `react-router-dom`: client-side page routes.
- `bootstrap`, `react-bootstrap`: CSS framework and React components.
- `react-select`: searchable, multi-select tag controls.
- `react-markdown`: renders note Markdown as page content.
- `uuid`: creates unique note and tag IDs.
- `express`: provides the server-side API foundation.
- `express-rate-limit`: applies a per-IP limit to summarization requests.
- `openai`: sends server-side chat-completion requests to an OpenAI-compatible provider.

The project-specific install command when adding these to a fresh scaffold is:

```cmd
npm install bootstrap express express-rate-limit openai react-bootstrap react-markdown react-router-dom react-select uuid
npm install --save-dev @types/uuid
```

Vite, TypeScript, React's Vite plugin, the React Compiler plugin, ESLint, and their supporting type packages are development dependencies already listed in `package.json`. For a clone of this repository, `npm ci` installs all runtime and development dependencies; do not repeat the package-by-package commands.

## Source Map

- `index.html`: HTML shell, favicon link, Google Fonts links, and the `root` element React mounts into.
- `public/favicon.png`: optimized browser tab icon served from `/favicon.png`.
- `src/main.tsx`: mounts React and wraps the app in `BrowserRouter` so client routes work.
- `src/App.tsx`: top-level composition root connecting `useNotesStore`, the workspace header and sidebar, the tag modal, and React Router routes.
- `src/types/note.ts`: canonical TypeScript types (`Note`, `RawNote`, `RawNoteData`, `NoteData`, `Tag`, and `NoteView`).
- `src/hooks/useLocalStorage.ts`: reusable hook that safely reads/parses JSON from `localStorage` at startup and persists updates.
- `src/hooks/useNotesStore.ts`: owns `NOTES` and `TAGS` persistence, derives `activeNotes`, `favouriteNotes`, and `deletedNotes`, and exposes note/tag mutations.
- `src/utils/tags.ts`: case-insensitive tag lookup and creation helper shared across filters and forms.
- `src/utils/markdown.ts`: plain-text excerpt stripper for note cards.
- `src/components/AppHeader.tsx`: edge-to-edge workspace header with brand logo, mobile sidebar toggle, and active note/tag counts.
- `src/components/AppSidebar.tsx`: left workspace navigation rail for All Notes, Favourite Notes, and Deleted Notes.
- `src/components/NoteCard.tsx` & `src/components/NoteCard.module.css`: note preview card with favourite toggle and deleted-note restore/permanent-delete actions.
- `src/components/EditTagsModal.tsx`: modal for renaming and deleting tags globally.
- `src/components/NoteForm.tsx`: shared create/edit form for title, Markdown body, and tags.
- `src/components/NoteSummary.tsx`: user-triggered AI summary panel, privacy disclosure, `AbortController` cancellation, loading skeleton, and Markdown summary output.
- `src/components/StarIcon.tsx`: shared SVG star icon component.
- `src/pages/NotesListPage.tsx`: list and search/tag filter screen powering All Notes, Favourite Notes, and Deleted Notes.
- `src/pages/NewNotePage.tsx`: new-note screen that parses optional prefill state from active filters and renders `NoteForm`.
- `src/pages/NoteLayout.tsx` & `src/pages/useNote.ts`: resolves a note from the URL `:id` parameter, redirects to `/` if missing, and shares it via outlet context.
- `src/pages/NoteDetailPage.tsx`: note reading view, Markdown prose container, AI summary panel, and Favourite/Edit/Delete/Restore controls.
- `src/pages/EditNotePage.tsx`: edit screen loading the active note from `useNote()` into `NoteForm`.
- `src/styles/theme.css` & `src/styles/selectTheme.ts`: design system CSS tokens, layout styles, and matching `react-select` styles.
- `src/assets/icons/*.png`: optimized transparent brand logo and sidebar navigation icons.
- `api/index.js`: Vercel Node.js serverless function entry point wrapping `createApp()`.
- `server/app.js`: defines Express API routes, JSON 404 handling for unknown `/api` paths, and local `npm start` static/SPA serving.
- `server/index.js`: validates `PORT`, configures API-only vs. full-stack serving for local Node execution, and handles graceful `SIGINT`/`SIGTERM` shutdown.
- `server/ai.js`: validates trimmed provider configuration and requests a note summary from the OpenAI-compatible model.
- `server/*.test.js`: API, Vercel serverless handler, and mocked provider integration tests.
- `vercel.json`: Vercel build and rewrite configuration serving `dist/` from the Edge CDN, routing `/api/*` to `api/index.js`, and falling back browser routes to `/index.html`.

## Page Routes

- `/`: All Notes list, title/tag filters, **New Note**, and **Edit Tags** controls.
- `/favourites`: Favourite Notes list and title/tag filters.
- `/deleted`: Deleted Notes list, title/tag filters, and **Empty Deleted** control.
- `/new`: create a note (optionally prefilled from active title/tag filters).
- `/:id`: view one note (with AI summary and Edit/Favourite/Delete controls for active notes, or Restore/Delete forever for deleted notes).
- `/:id/edit`: edit an active note (deleted notes redirect to `/:id`).
- Any unmatched browser path redirects to `/`.
- `GET /api/health`: API health check, available directly on port `3001` and through Vite's `/api` proxy.
- `POST /api/summarize`: accepts a JSON `title` and `markdown`, then returns `{ "summary": "..." }`. The endpoint validates input, limits request size and frequency, and does not persist note content.

`BrowserRouter` uses the browser URL for navigation. `NoteLayout` is the parent route for `/:id` and provides the matching note via `useNote()` to `NoteDetailPage` and `EditNotePage`.

When started with `npm start`, Express serves `dist` and falls back to `index.html` for browser routes, so direct navigation and refreshes continue to work. Unknown `/api` paths return JSON 404 responses in both development and production.

## Data And User Actions

`useNotesStore` stores two arrays under local-storage keys `NOTES` and `TAGS`. A tag has an `id` and `label`. A stored raw note has an `id`, `title`, `markdown`, `tagIds`, and optional `isFavorite` and `isDeleted` flags. The UI-facing `Note` resolves full `Tag` objects via a `Map` lookup over `TAGS`.

Creating a note generates a UUID and stores its selected tag IDs. Editing replaces that note's title, Markdown, and tag IDs. Favouriting pins an active note into `/favourites` while keeping it visible in All Notes. Deleting an active note soft-deletes it (`isDeleted: true`) into `/deleted`, where it can be restored or permanently removed. Creating a tag deduplicates labels case-insensitively; renaming updates the shared tag record, and deleting a tag removes it from `TAGS` and strips its ID from stored notes.

Because data is local to the browser, clearing site storage or using another browser profile may make notes appear missing. That does not mean the source files were deleted. There is currently no export, backup, or cloud synchronization feature.

## TypeScript Import Rule

`tsconfig.app.json` sets `verbatimModuleSyntax` to `true`. When an imported symbol is used only as a TypeScript type, mark the import as type-only, for example:

```ts
import type { NoteData, Tag } from "../types/note"
```

For a mixed import, use `type` on the type name or split the type and runtime imports. Without this, TypeScript can report that a type must be imported using a type-only import.

## Deploy To Vercel

This repository is configured for Vercel via `vercel.json` and `api/index.js`. Static Vite assets (`dist/`) deploy to Vercel's Edge CDN with zero cold start, while `/api/*` endpoints run as a Node.js serverless function. To deploy:

1. Push all commits to GitHub and sign in at `https://vercel.com`.
2. Click **Add New... → Project** and import the `note-taking-app` GitHub repository.
3. Confirm Vercel detects the **Vite** framework preset (`npm run build` build command and `dist` output directory from `vercel.json`).
4. Expand **Environment Variables** and add:
   - `AI_KEY`: your Groq (or OpenAI-compatible) secret API key.
   - `AI_MODEL`: your target model ID (for example, `openai/gpt-oss-20b`).
   - `AI_URL` *(optional)*: defaults to `https://api.groq.com/openai/v1` when omitted.
5. Click **Deploy** and wait for the build to complete.
6. Verify `/`, refresh client routes (`/favourites`, `/deleted`, and `/<note-id>`), check `/api/health` (`{"status":"ok"}`), and test **Summarize note** on a sample note.
7. Never commit `.env` or expose `AI_KEY` in `VITE_*` frontend variables.

## Troubleshooting

- **Folder name appears twice:** create the Vite project from its parent directory and supply the name once; or use `.` when scaffolding inside the intended empty folder.
- **Blank browser page:** inspect the browser console and terminal running Vite. Look for the first import, syntax, or runtime exception; later errors may be consequences of the first one. Confirm each imported component file exists and exports the exact name its caller imports.
- **Component export error:** a file must contain a complete component body, and its named export must match the import. A declaration ending before the function body is implemented cannot render.
- **Type-only import diagnostic:** use `import type` for type aliases and interfaces when `verbatimModuleSyntax` is enabled.
- **Editor says existing relative modules are missing:** confirm VS Code opened the repository root (the folder containing `package.json`) and verify the files exist in `src`. If the app still runs and the files exist, restart the TypeScript server from the Command Palette; if needed, reload the VS Code window. Do not rewrite valid imports solely to silence stale diagnostics.
- **Dependency or command not found:** confirm the terminal is in the project root and Node.js/npm are installed. `node_modules` is recreated with `npm ci`.
- **PowerShell blocks `npm.ps1`:** use a Command Prompt terminal and run `npm ...`; do not change the machine's execution policy just for this project.
- **Changes do not appear:** make sure the Vite dev server is still running, use the URL it printed, and refresh the browser.

## Rebuilding From A New Vite Scaffold

From the directory above where the project should live:

```cmd
npm create vite@latest note-taking-app -- --template react-ts
cd note-taking-app
npm install
npm install bootstrap react-bootstrap react-markdown react-router-dom react-select uuid
npm install --save-dev @types/uuid
```

Then add the app source and configuration, and use `npm run dev`. For this existing repository, do not repeat scaffolding or reinstall packages individually; use `npm ci` to restore the checked-in dependency set.