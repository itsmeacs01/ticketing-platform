# E2E tests (Playwright)

These tests drive a real browser against a real backend — they are not mocked,
unlike the Vitest/RTL specs in `components/*.test.tsx` and `lib/*.test.ts`.
They specifically exercise behavior that mocked unit tests structurally
cannot: many independent browser sessions (50, round-robin across whatever
events are seeded) completing checkout at the exact same moment.

## Prerequisites

1. Postgres and Redis running, and the backend seeded and started:
   ```sh
   cd ../backend
   npm run seed
   npm run start:dev   # listens on http://localhost:8000
   ```
2. Playwright browsers installed (once):
   ```sh
   npx playwright install --with-deps
   ```

Playwright itself boots the frontend (`next build && next start`) via the
`webServer` option in `playwright.config.ts` — you don't need `npm run dev`
running separately.

## Running

```sh
npm run test:e2e        # headless, chromium + firefox + webkit
npm run test:e2e:ui     # interactive UI mode, useful for debugging races
```

## How event data is chosen

There's no dedicated e2e seed — tests reuse whatever events the backend's
normal dev seed (`npm run seed` in `../backend`) created. `global-setup.ts`
queries `GET /events`, picks up to 10 `PUBLISHED` events that still have
available tickets (at least 3 required), and writes their slugs to
`e2e/.generated/events.json` (gitignored) for the specs to read. This avoids
hardcoding slugs that would break if the seed data changes. The 50 simulated
users in `concurrent-50-users-different-events.spec.ts` are distributed
round-robin across however many events were found.

If global setup fails with "Need at least 3 published events with available
tickets...", the seed hasn't been run or its events have sold out — rerun
`npm run seed` in `../backend`.

Each simulated user books the tier with the *most* remaining availability on
their event (via `incrementHighestAvailabilityTier` in `fixtures/checkout.ts`),
not just the first one with an enabled button. Several users land on the
same event (round-robin over a fixed pool of ~10), and small tiers (VIP,
capacity ~20-50) can sell out under that contention — picking the
highest-capacity tier (GA, hundreds of tickets) keeps the scenario
collision-free by design, rather than depending on a race the backend
is expected to resolve with a legitimate 409.
