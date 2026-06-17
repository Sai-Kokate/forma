# Forma

A personal fitness companion built as a progressive web app. Forma helps you log workouts, track progress, manage training programs, and learn about exercises — all from your phone or desktop browser.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Tailwind CSS v4 |
| Routing | React Router v7 |
| State | Zustand |
| Local DB | Dexie (IndexedDB) |
| Backend/Auth | Supabase (auth + Postgres) |
| Media Storage | Cloudflare R2 via a Workers proxy |
| Charts | Recharts |
| Build | Vite, vite-plugin-pwa |
| Tests | Vitest, Testing Library, MSW |
| CI | GitHub Actions (typecheck → test → build) |
| Package Manager | pnpm |

## Features

- **Workout Logging** — Start sessions, log sets with weight/reps, track cardio, and attach progress photos.
- **Rest Timer** — Configurable rest countdown between sets.
- **Programs & Splits** — Create or follow structured training programs.
- **Exercise Library** — Browse exercises with defaults for sets/reps/weight.
- **Learn** — Save articles, videos, and resources into collections.
- **Progress Tracking** — View strength charts, personal records, body stats, consistency streaks, and progress media.
- **Media Gallery** — Upload, tag, and compare progress photos side-by-side.
- **Offline-First** — Full IndexedDB local store with background sync to Supabase.
- **PWA** — Installable on iOS/Android with a service worker for offline access.

## Project Structure

```
forma/
├── public/              # Static assets & PWA icons
├── services/worker/     # Cloudflare Worker (R2 media proxy)
├── src/
│   ├── components/      # UI components (ui/, log/, learn/, progress/)
│   ├── db/              # Dexie schema, init, seed data
│   ├── hooks/           # Custom React hooks (auth, PWA install)
│   ├── lib/             # Supabase client, utilities
│   ├── pages/           # Route-level page components
│   └── services/        # Business logic (sync, hydration, PR engine, etc.)
├── .github/workflows/   # CI pipeline
└── package.json
```

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 9+

### Install

```bash
pnpm install
```

### Environment Variables

Copy `.env.local` and fill in your Supabase + Cloudflare values:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_R2_PUBLIC_URL=https://media.yourdomain.com
VITE_CF_WORKER_URL=https://forma-media.your-account.workers.dev
VITE_APP_ENV=development
```

### Development

```bash
pnpm dev
```

The app runs at `http://localhost:5173`.

### Worker (media proxy)

```bash
cd services/worker
wrangler dev --env preview
```

### Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start Vite dev server |
| `pnpm build` | Type-check then production build |
| `pnpm preview` | Serve the production build locally |
| `pnpm test` | Run unit tests (single run) |
| `pnpm test:watch` | Run tests in watch mode |
| `pnpm typecheck` | TypeScript type-check without emitting |

## Deployment

- **Frontend** — Deployed via Vercel (or any static host). Environment variables are set in the hosting dashboard.
- **Worker** — Deployed to Cloudflare Workers with `wrangler deploy --env production`.
- **Media** — Stored in Cloudflare R2; served via the worker or a custom domain.

## License

Private project — not licensed for redistribution.
