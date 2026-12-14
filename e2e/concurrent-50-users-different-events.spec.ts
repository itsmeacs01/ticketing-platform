import { readFile } from "node:fs/promises";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import {
  fillCheckoutForm,
  incrementHighestAvailabilityTier,
  payButton,
  proceedToCheckout,
} from "./fixtures/checkout";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(
  /\/$/,
  "",
);

async function loadEventSlugs(): Promise<string[]> {
  const raw = await readFile(path.join(__dirname, ".generated/events.json"), "utf-8");
  return (JSON.parse(raw) as { slugs: string[] }).slugs;
}

const USER_COUNT = 50;
const ARRANGE_BATCH_SIZE = 10;

test("50 simulated users buy tickets across different events at the same moment", async ({
  browser,
}) => {
  test.setTimeout(300_000);

  const slugs = await loadEventSlugs();
  const users = Array.from({ length: USER_COUNT }, (_, i) => {
    const slug = slugs[i % slugs.length];
    return {
      slug,
      email: `user-${i}+${slug}@example.test`,
      fullName: `Test User ${i}`,
    };
  });

  const contexts = await Promise.all(users.map(() => browser.newContext()));
  const pages: Page[] = await Promise.all(contexts.map((ctx) => ctx.newPage()));
  const eventNames: string[] = new Array(users.length);

  try {
    for (let start = 0; start < pages.length; start += ARRANGE_BATCH_SIZE) {
      const batch = pages.slice(start, start + ARRANGE_BATCH_SIZE);
      await Promise.all(
        batch.map(async (page, offset) => {
          const i = start + offset;
          const user = users[i];
          await page.goto(`/events/${user.slug}`);
          eventNames[i] = await page.getByRole("heading", { level: 1 }).innerText();
          await incrementHighestAvailabilityTier(page, API_BASE, user.slug, 1);
          await proceedToCheckout(page);
          await fillCheckoutForm(page, { email: user.email, fullName: user.fullName });
          await expect(payButton(page)).toBeEnabled();
        }),
      );
    }

    await Promise.all(pages.map((page) => payButton(page).click()));

    for (let i = 0; i < pages.length; i++) {
      const page = pages[i];
      await page.bringToFront();
      await expect(page).toHaveURL(/\/bookings\/[0-9a-f-]{36}/, { timeout: 30_000 });

      const main = page.getByRole("main");
      await expect(main.getByText(eventNames[i], { exact: true }).first()).toBeVisible({
        timeout: 15_000,
      });
      await expect(main.getByText("Confirmed", { exact: true }).first()).toBeVisible({
        timeout: 15_000,
      });

      const bookingId = new URL(page.url()).pathname.split("/").pop();
      const res = await page.request.get(`${API_BASE}/bookings/${bookingId}`);
      expect(res.ok()).toBe(true);
      const booking = await res.json();
      expect(booking.status).toBe("CONFIRMED");
      expect(booking.event?.slug).toBe(users[i].slug);
    }
  } finally {
    await Promise.all(contexts.map((ctx) => ctx.close()));
  }
});
