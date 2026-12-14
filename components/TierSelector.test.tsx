import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TierSelector } from "./TierSelector";
import type { TicketTier, TierAvailability } from "@/lib/types";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

const vip: TicketTier = {
  id: "tier-vip",
  eventId: "evt-1",
  code: "VIP",
  name: "VIP",
  priceCents: 10000,
  currency: "USD",
  maxPerBooking: 4,
  displayOrder: 1,
};

const ga: TicketTier = {
  id: "tier-ga",
  eventId: "evt-1",
  code: "GA",
  name: "General Admission",
  priceCents: 1000,
  currency: "USD",
  maxPerBooking: 10,
  displayOrder: 2,
};

function renderSelector(availability: TierAvailability[]) {
  return render(
    <TierSelector
      eventId="evt-1"
      eventName="Test Show"
      tiers={[vip, ga]}
      availability={availability}
    />,
  );
}

const fullAvailability: TierAvailability[] = [
  { tierId: "tier-vip", name: "VIP", priceCents: 10000, currency: "USD", maxPerBooking: 4, available: 50 },
  { tierId: "tier-ga", name: "General Admission", priceCents: 1000, currency: "USD", maxPerBooking: 10, available: 200 },
];

describe("TierSelector", () => {
  it("renders each tier with its USD price and availability", () => {
    renderSelector(fullAvailability);
    expect(screen.getByText("VIP")).toBeInTheDocument();
    expect(screen.getByText("$100.00")).toBeInTheDocument();
    expect(screen.getByText("General Admission")).toBeInTheDocument();
    expect(screen.getByText("$10.00")).toBeInTheDocument();
  });

  it("disables checkout until at least one ticket is selected", async () => {
    const user = userEvent.setup();
    renderSelector(fullAvailability);

    const checkout = screen.getByRole("button", { name: /select tickets to continue/i });
    expect(checkout).toBeDisabled();

    await user.click(screen.getByRole("button", { name: /increase vip quantity/i }));

    expect(
      screen.getByRole("button", { name: /proceed to checkout/i }),
    ).toBeEnabled();
  });

  it("computes a live subtotal from selected quantities", async () => {
    const user = userEvent.setup();
    renderSelector(fullAvailability);

    await user.click(screen.getByRole("button", { name: /increase vip quantity/i }));
    await user.click(screen.getByRole("button", { name: /increase vip quantity/i }));

    expect(screen.getAllByText("$200.00").length).toBeGreaterThan(0);
  });

  it("bounds quantity by min(maxPerBooking, available)", async () => {
    const user = userEvent.setup();
    renderSelector([
      { tierId: "tier-vip", name: "VIP", priceCents: 10000, currency: "USD", maxPerBooking: 4, available: 2 },
      { tierId: "tier-ga", name: "General Admission", priceCents: 1000, currency: "USD", maxPerBooking: 10, available: 0 },
    ]);

    const increase = screen.getByRole("button", { name: /increase vip quantity/i });
    await user.click(increase);
    await user.click(increase);
    await user.click(increase);
    expect(increase).toBeDisabled();
    expect(screen.getAllByText("$200.00").length).toBeGreaterThan(0); // 2 × $100
  });
});
