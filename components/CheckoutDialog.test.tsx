import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CheckoutDialog, type CheckoutItem } from "./CheckoutDialog";
import { ApiError } from "@/lib/api";

const routerMocks = vi.hoisted(() => ({
  push: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => routerMocks,
}));

vi.mock("@/lib/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api")>();
  return { ...actual, createBooking: vi.fn() };
});

// Imported after the mock so we get the mocked function.
import { createBooking } from "@/lib/api";
const createBookingMock = vi.mocked(createBooking);

const items: CheckoutItem[] = [
  { tierId: "tier-vip", name: "VIP", priceCents: 10000, currency: "USD", quantity: 2 },
];

function renderDialog() {
  return render(
    <CheckoutDialog
      open
      onClose={() => {}}
      eventId="evt-1"
      eventName="Test Show"
      items={items}
    />,
  );
}

async function fillCustomer(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByRole("textbox", { name: /email/i }), "jane@example.com");
  await user.type(screen.getByRole("textbox", { name: /full name/i }), "Jane Doe");
}

describe("CheckoutDialog", () => {
  beforeEach(() => {
    routerMocks.push.mockReset();
    routerMocks.refresh.mockReset();
    createBookingMock.mockReset();
  });

  it("shows the order summary and total", () => {
    renderDialog();
    expect(screen.getByText("Test Show")).toBeInTheDocument();
    expect(screen.getByText(/VIP/)).toBeInTheDocument();
    // 2 × $100 appears as both the line item and the total.
    expect(screen.getAllByText("$200.00").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole("button", { name: /pay \$200\.00/i })).toBeInTheDocument();
  });

  it("blocks submission and shows a field error for an invalid email", async () => {
    const user = userEvent.setup();
    renderDialog();

    await user.type(screen.getByRole("textbox", { name: /email/i }), "not-an-email");
    await user.type(screen.getByRole("textbox", { name: /full name/i }), "Jane Doe");
    await user.click(screen.getByRole("button", { name: /pay/i }));

    expect(createBookingMock).not.toHaveBeenCalled();
    expect(screen.getByText(/valid email/i)).toBeInTheDocument();
  });

  it("redirects to the confirmation page on success", async () => {
    const user = userEvent.setup();
    createBookingMock.mockResolvedValue({ id: "booking-123" } as never);
    renderDialog();

    await fillCustomer(user);
    await user.click(screen.getByRole("button", { name: /pay/i }));

    await waitFor(() =>
      expect(routerMocks.push).toHaveBeenCalledWith("/bookings/booking-123"),
    );
  });

  it("handles a 409 sold-out by refreshing availability and messaging the user", async () => {
    const user = userEvent.setup();
    createBookingMock.mockRejectedValue(new ApiError(409, "Not enough tickets available"));
    renderDialog();

    await fillCustomer(user);
    await user.click(screen.getByRole("button", { name: /pay/i }));

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/sold out/i));
    expect(routerMocks.refresh).toHaveBeenCalled();
  });

  it("offers a retry on payment decline that reuses the same idempotency key", async () => {
    const user = userEvent.setup();
    createBookingMock.mockRejectedValue(new ApiError(402, "Payment was declined. Please try again."));
    renderDialog();

    await fillCustomer(user);
    await user.click(screen.getByRole("button", { name: /pay/i }));

    await waitFor(() =>
      expect(screen.getByRole("button", { name: /retry payment/i })).toBeInTheDocument(),
    );

    await user.click(screen.getByRole("button", { name: /retry payment/i }));

    await waitFor(() => expect(createBookingMock).toHaveBeenCalledTimes(2));
    const firstKey = createBookingMock.mock.calls[0][1];
    const secondKey = createBookingMock.mock.calls[1][1];
    expect(firstKey).toBe(secondKey);
  });

  it("maps a 422 field error onto the matching input", async () => {
    const user = userEvent.setup();
    createBookingMock.mockRejectedValue(
      new ApiError(422, "Validation failed", [
        { property: "email", message: "Email already blocked." },
      ]),
    );
    renderDialog();

    await fillCustomer(user);
    await user.click(screen.getByRole("button", { name: /pay/i }));

    await waitFor(() =>
      expect(screen.getByText("Email already blocked.")).toBeInTheDocument(),
    );
  });
});
