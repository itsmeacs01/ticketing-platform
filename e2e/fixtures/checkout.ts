import type { Locator, Page } from "@playwright/test";

interface TierAvailability {
  tierId: string;
  name: string;
  available: number;
}

export async function incrementHighestAvailabilityTier(
  page: Page,
  apiBase: string,
  slug: string,
  times: number,
): Promise<void> {
  const res = await page.request.get(`${apiBase}/events/${slug}/availability`);
  const availability = (await res.json()) as TierAvailability[];
  const best = availability.reduce((max, tier) =>
    tier.available > max.available ? tier : max,
  );
  if (best.available <= 0) {
    throw new Error(`No available ticket tier found for event ${slug}`);
  }
  const increaseButton = page.getByRole("button", { name: `Increase ${best.name} quantity` });
  for (let i = 0; i < times; i++) {
    await increaseButton.click();
  }
}

export async function proceedToCheckout(page: Page): Promise<void> {
  await page.getByRole("button", { name: /proceed to checkout/i }).click();
}

export async function fillCheckoutForm(
  page: Page,
  { email, fullName }: { email: string; fullName: string },
): Promise<void> {
  await page.getByRole("textbox", { name: /email/i }).fill(email);
  await page.getByRole("textbox", { name: /full name/i }).fill(fullName);
}

export function payButton(page: Page): Locator {
  return page.getByRole("button", { name: /pay/i });
}
