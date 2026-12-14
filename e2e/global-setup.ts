import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/$/, "");
const MIN_EVENTS_NEEDED = 3;
const MAX_EVENTS = 10;
const HEALTH_CHECK_TIMEOUT_MS = 30_000;
const HEALTH_CHECK_INTERVAL_MS = 1_000;

interface EventSummary {
  slug: string;
  status: string;
}

interface TierAvailability {
  tierId: string;
  available: number;
}

async function waitForBackend(): Promise<void> {
  const deadline = Date.now() + HEALTH_CHECK_TIMEOUT_MS;
  let lastError: unknown;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${API_BASE}/events`);
      if (res.ok) return;
      lastError = new Error(`GET /events returned ${res.status}`);
    } catch (err) {
      lastError = err;
    }
    await new Promise((resolve) => setTimeout(resolve, HEALTH_CHECK_INTERVAL_MS));
  }
  throw new Error(
    `Backend at ${API_BASE} did not respond to GET /events within ${HEALTH_CHECK_TIMEOUT_MS}ms. ` +
      `Start it with "cd ../backend && npm run seed && npm run start:dev" before running e2e tests. ` +
      `Last error: ${String(lastError)}`,
  );
}

async function hasAvailableTier(slug: string): Promise<boolean> {
  const res = await fetch(`${API_BASE}/events/${slug}/availability`);
  if (!res.ok) return false;
  const availability = (await res.json()) as TierAvailability[];
  return availability.some((tier) => tier.available > 0);
}

export default async function globalSetup(): Promise<void> {
  await waitForBackend();

  const res = await fetch(`${API_BASE}/events`);
  const events = (await res.json()) as EventSummary[];
  const published = events.filter((event) => event.status === "PUBLISHED");

  const chosenSlugs: string[] = [];
  for (const event of published) {
    if (chosenSlugs.length >= MAX_EVENTS) break;
    if (await hasAvailableTier(event.slug)) {
      chosenSlugs.push(event.slug);
    }
  }

  if (chosenSlugs.length < MIN_EVENTS_NEEDED) {
    throw new Error(
      `Need at least ${MIN_EVENTS_NEEDED} published events with available tickets to run the concurrency suite, ` +
        `but only found ${chosenSlugs.length}. Run "npm run seed" in ../backend first.`,
    );
  }

  const outDir = path.join(__dirname, ".generated");
  await mkdir(outDir, { recursive: true });
  await writeFile(
    path.join(outDir, "events.json"),
    JSON.stringify({ slugs: chosenSlugs }, null, 2),
  );
}
