# Frontend

Next.js (App Router) + React + TypeScript client for the Concert Ticket Booking app.

## Prerequisites

- Node.js 20+ and npm
- The [backend](../backend/README.md) running and reachable (default: `http://localhost:8000`)

## 1. Configure environment

```bash
cp .env.example .env
```

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the backend API — must match the backend's `PORT`/`BASE_URL` |
| `NEXT_PUBLIC_SITE_URL` | Public URL of this frontend — used for canonical links, `sitemap.xml`, and "Add to calendar" invites |

## 2. Install and run

```bash
npm install
npm run dev     # http://localhost:3000, with hot reload
```

Other run modes:

```bash
npm run build   # production build
npm run start   # run the production build (run `npm run build` first)
```

Open `http://localhost:3000` — you should see the seeded event, be able to pick a tier, and complete a (simulated) checkout.

## 3. Run tests

```bash
npm run test       # unit tests in watch mode (vitest)
npm run test:run   # unit tests, single run
npm run test:e2e   # Playwright e2e — requires both backend and frontend running
```

## Project layout

- `app/` — Next.js App Router routes (event page, booking confirmation, sitemap/robots, error/loading/not-found boundaries)
- `components/` — UI components (checkout dialog, tier selector, ticket QR/PDF, event card/slider)
- `lib/` — API client, formatting/validation helpers, ticket PDF generation, calendar/maps links
- `e2e/` — Playwright end-to-end tests
