# CLAUDE.md

Guidance for Claude Code in this repository.

## Commands

```bash
pnpm dev          # Dev server on port 2003
pnpm build        # Production build to dist/ (remoteEntry.js for the shell)
pnpm preview      # Preview production build
pnpm type-check   # TypeScript check (no emit)
pnpm lint         # ESLint (prettier runs as an ESLint rule)
pnpm lint:fix     # ESLint with auto-fix
pnpm format       # Prettier write
pnpm test         # Vitest over src/**/*.test.ts (pure logic only)
```

Standalone dev: `http://localhost:2003/?mock` fakes the shell and the
`/habits` API in memory (`src/dev/mockShell.ts`); `?mock=seed` adds sample
habits. Without `?mock` and without the shell, no data loads.

## Environment

`APP_AUTH_URL` — mfex-api base URL, a full URL with scheme, e.g.
`https://api.mfex-shell.com` (default `http://localhost:8888`). It is baked in
at build time, so on Cloudflare set it under the Worker's build variables. A
bare host gets `https://` added (`utils/url.ts`). Set in
`.env` (never commit it; see `.env.example`) or the shell environment.

## Deploy

Cloudflare Workers static assets (`wrangler.jsonc`): build `pnpm build`, deploy
`npx wrangler deploy` (serves `dist/`, SPA fallback). `public/_headers` sets
CORS so mfex-shell can load `remoteEntry.js` cross-origin. `wrangler` is a dev
dependency and `esbuild`/`workerd` are in `pnpm-workspace.yaml` `allowBuilds`;
pnpm 12 fails the install (`ERR_PNPM_IGNORED_BUILDS`) without them.

## Architecture

**h@bit is a Module Federation micro-frontend** (`name: 'habit'`) mounted by
mfex-shell at `dashboard/habit/*`. It exposes `./App` via `remoteEntry.js`.
`src/index.tsx` → async `bootstrap.tsx` runs it standalone.

`App` takes two props from the shell:
- `storageGrant` — capability for h@bit's slice of shell storage (`utils/storage.ts`, UI prefs only).
- `appBarSlot` — appbar element; the settings button is portalled into it. Without it the button sits at the end of the tab bar.

### Shell services (`window.__SHELL_SERVICES__`)

- `apiClient` — every request goes through `apiClient.request(...)` in `src/services/api.ts`. Never call `fetch`. Queries are `enabled: !!apiClient`.
- `i18n` — h@bit registers its `habit` namespace (`hooks/useI18n.ts`, English + Vietnamese). Use `useHabitTranslation()`; `t(key, { name })` fills `{name}` placeholders. Add every string to both locales. Without the shell it falls back to the bundled English.
- `toast` — mutation errors and confirmations.
- `colorMode` — `ThemeProvider` follows the shell's light/dark.
- `storage` — see `storageGrant`.

### API contract (mfex-api `/habits`)

Dates are `YYYY-MM-DD` in the user's timezone; weekdays are JS (`0` = Sunday). An empty `daysOfWeek` means every day.

- `GET /habits?includeArchived=true`, `POST`, `PATCH /:id`, `DELETE /:id`
- `PATCH /habits/:id/archive {archived}`, `PATCH /habits/reorder {ids}`
- `PUT /habits/:id/checks/:date {count}` (0 removes), `GET /habits/checks?from&to`
- `GET /habits/stats?from&to` → `{habitId, currentStreak, bestStreak, scheduled, completed, completionRate}[]`
- `GET/PUT /habits/reflections/:date`, `GET /habits/reflections?from&to`
- `GET/PUT /habits/settings` `{timezone, reflectionReminder{enabled,time}}`

Types live in `src/types/habit.ts`; query hooks in `src/hooks/api/useHabits.ts`.

### Features (`src/features/`)

- `today/` — goals, today's habits as tap-to-tick cells, 06–21 hourly schedule, mood, note, quote. `useReflectionDraft` keeps a local draft and autosaves with a debounced `PUT` (`AUTOSAVE_MS`); a pending edit flushes on date change/unmount.
- `month/` — habits × days grid. Ticks are optimistic (`useSetCheck` patches every cached check range holding the date, rolls back on error). Unscheduled days are greyed; future days disabled. Streak and % come from `/stats`.
- `habits/` — create/edit (react-hook-form + zod, `habitSchema.ts`), archive, reorder (up/down), delete. Reminders send `daysOfWeek: []` so they follow the habit's schedule.
- `settings/` — dialog: timezone and the daily reflection reminder. mfex-api defaults to UTC; `useSyncTimezone` saves the browser timezone once on first load when settings still say UTC.

Tapping a cell cycles its count `0 → … → targetPerDay → 0`.

### UI conventions

- MUI v7 + Emotion; theme in `src/configs/theme.ts` mirrors the shell.
- Icons: **lucide-react only** — no `@mui/icons-material`.
- `SxProps` style constants at the bottom of each component file.
- Feature landings (`*Landing.tsx`) orchestrate; sub-components in `components/`.
- Pure logic goes in `utils/` or feature schema files, with a Vitest spec.

### Shared singletons

`react`, `react-dom`, `react/jsx-runtime` are `singleton: true, eager: true`.
Don't add shared packages without coordinating with mfex-shell.

## Workflow

Tickets live in the mfex-api tracker, project **Habit** (`6b1ad1884e20535ffc80ce16`).
Branches: `feature/HABIT-<taskId>-<title>` (or `fix/...`); commit scope is the
ticket id, e.g. `feat(HABIT-<taskId>): ...`.
