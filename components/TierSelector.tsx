"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { formatMoney } from "@/lib/format";
import { tierBarClass, tierDotClass, tierImageUrl } from "@/lib/tier-colors";
import { urgencyBarPercent, urgencyLabel, urgencyLevel } from "@/lib/urgency";
import { CheckoutDialog, type CheckoutItem } from "@/components/CheckoutDialog";
import type { TicketTier, TierAvailability } from "@/lib/types";

export function TierSelector({
  eventId,
  eventName,
  tiers,
  availability,
}: {
  eventId: string;
  eventName: string;
  tiers: TicketTier[];
  availability: TierAvailability[];
}) {
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const byTierId = useMemo(
    () => new Map(availability.map((a) => [a.tierId, a])),
    [availability],
  );
  const [quantities, setQuantities] = useState<Record<string, number>>(() =>
    Object.fromEntries(tiers.map((tier) => [tier.id, 0])),
  );

  const maxByTierId = useMemo(() => {
    return new Map(
      tiers.map((tier) => {
        const remaining = byTierId.get(tier.id)?.available ?? 0;
        return [tier.id, Math.max(0, Math.min(tier.maxPerBooking, remaining))];
      }),
    );
  }, [tiers, byTierId]);

  useEffect(() => {
    setQuantities((prev) => {
      let changed = false;
      const next: Record<string, number> = {};
      for (const tier of tiers) {
        const max = maxByTierId.get(tier.id) ?? 0;
        const current = prev[tier.id] ?? 0;
        const clamped = Math.max(0, Math.min(current, max));
        next[tier.id] = clamped;
        if (clamped !== current) changed = true;
      }
      return changed ? next : prev;
    });
  }, [tiers, maxByTierId]);

  function setQuantity(tierId: string, next: number) {
    const max = maxByTierId.get(tierId) ?? 0;
    setQuantities((prev) => ({
      ...prev,
      [tierId]: Math.max(0, Math.min(next, max)),
    }));
  }

  const subtotalCents = tiers.reduce(
    (sum, tier) => sum + (quantities[tier.id] ?? 0) * tier.priceCents,
    0,
  );
  const totalQuantity = tiers.reduce(
    (sum, tier) => sum + (quantities[tier.id] ?? 0),
    0,
  );
  const hasSelection = totalQuantity > 0;
  const currency = tiers[0]?.currency ?? "USD";

  const selectedItems: CheckoutItem[] = tiers
    .filter((tier) => (quantities[tier.id] ?? 0) > 0)
    .map((tier) => ({
      tierId: tier.id,
      name: tier.name,
      priceCents: tier.priceCents,
      currency: tier.currency,
      quantity: quantities[tier.id] ?? 0,
    }));

  return (
    <div>
      <ul className="flex flex-col gap-2">
        {tiers.map((tier) => {
          const remaining = byTierId.get(tier.id)?.available ?? 0;
          const level = urgencyLevel(remaining);
          const soldOut = level === "soldOut";
          const barPercent = urgencyBarPercent(remaining, tier.capacity);
          const max = maxByTierId.get(tier.id) ?? 0;
          const quantity = quantities[tier.id] ?? 0;
          const selected = quantity > 0;

          return (
            <li
              key={tier.id}
              className={`rounded-xl border px-4 py-2.5 transition-colors ${
                soldOut
                  ? "border-border bg-surface-2/40 opacity-50"
                  : selected
                    ? "border-accent/50 bg-accent-soft"
                    : "border-border bg-surface-2/60"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  {tierImageUrl(tier) && (
                    <Image
                      src={tierImageUrl(tier)!}
                      alt=""
                      width={32}
                      height={32}
                      className="h-8 w-8 shrink-0 rounded-lg object-cover"
                    />
                  )}
                  <div>
                    <span className="flex items-center gap-2 font-medium">
                      <span className={`h-2 w-2 rounded-full ${tierDotClass(tier)}`} />
                      {tier.name}
                    </span>
                    {tier.description && (
                      <span className="mt-1 block text-xs text-muted">
                        {tier.description}
                      </span>
                    )}
                  </div>
                </div>
                <span className="shrink-0 font-mono text-sm font-semibold">
                  {formatMoney(tier.priceCents, tier.currency)}
                </span>
              </div>

              <div className="mt-2.5 flex items-center gap-2">
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/8">
                  <div
                    className={`h-full rounded-full ${tierBarClass(tier)} ${level === "critical" ? "animate-pulse-ring" : ""}`}
                    style={{ width: `${soldOut ? 0 : Math.max(barPercent, 4)}%` }}
                  />
                </div>
                <span
                  className={`shrink-0 text-[11px] font-medium ${level === "critical" ? "text-hype" : "text-muted"}`}
                >
                  {urgencyLabel(level, remaining)}
                </span>
              </div>

              {!soldOut && (
                <div className="mt-3 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    aria-label={`Decrease ${tier.name} quantity`}
                    disabled={quantity <= 0}
                    onClick={() => setQuantity(tier.id, quantity - 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-white/5 text-base text-foreground transition-colors hover:border-border-strong hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    −
                  </button>
                  <span className="w-6 text-center font-mono text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase ${tier.name} quantity`}
                    disabled={quantity >= max}
                    onClick={() => setQuantity(tier.id, quantity + 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-white/5 text-base text-foreground transition-colors hover:border-border-strong hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
        <span className="text-sm text-muted">Subtotal</span>
        <span className="font-mono text-xl font-semibold tabular-nums">
          {formatMoney(subtotalCents, currency)}
        </span>
      </div>

      <button
        type="button"
        disabled={!hasSelection}
        onClick={() => setCheckoutOpen(true)}
        className="mt-3 w-full rounded-full bg-accent py-2.5 text-sm font-semibold text-accent-foreground transition-all duration-200 hover:shadow-[0_12px_30px_-10px] hover:shadow-accent/60 disabled:cursor-not-allowed disabled:bg-white/5 disabled:text-muted disabled:shadow-none"
      >
        {hasSelection ? "Proceed to checkout" : "Select tickets to continue"}
      </button>

      <CheckoutDialog
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        eventId={eventId}
        eventName={eventName}
        items={selectedItems}
      />
    </div>
  );
}
