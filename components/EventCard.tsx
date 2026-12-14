import Image from "next/image";
import Link from "next/link";
import { getAvailability } from "@/lib/api";
import { bannerTheme } from "@/lib/banner-theme";
import { formatMoney } from "@/lib/format";
import { tierBarClass, tierDotClass } from "@/lib/tier-colors";
import { urgencyBarPercent, urgencyLabel, urgencyLevel } from "@/lib/urgency";
import type { Event } from "@/lib/types";

export async function EventCard({
  event,
  priority = false,
}: {
  event: Event;
  priority?: boolean;
}) {
  const availability = await getAvailability(event.slug);
  const byTierId = new Map(availability.map((a) => [a.tierId, a]));
  const startsAt = new Date(event.startsAt);
  const tiers = event.ticketTiers ?? [];
  const theme = bannerTheme(event.id);

  const minRemaining = Math.min(
    ...tiers.map((tier) => byTierId.get(tier.id)?.available ?? 0),
  );
  const eventIsHot = Number.isFinite(minRemaining) && urgencyLevel(minRemaining) === "critical";
  const eventSoldOut =
    tiers.length > 0 && tiers.every((tier) => (byTierId.get(tier.id)?.available ?? 0) <= 0);
  const cheapestTier = tiers.length
    ? tiers.reduce((min, tier) => (tier.priceCents < min.priceCents ? tier : min))
    : null;

  return (
    <Link href={`/events/${event.slug}`} className="group block h-full">
      <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-300 hover:-translate-y-1 hover:border-border-strong hover:shadow-[0_24px_60px_-28px_rgba(0,0,0,0.9)]">
        {/* Poster */}
        <div className={`relative overflow-hidden bg-gradient-to-br p-5 ${theme.gradient}`}>
          {event.imageUrl && (
            <Image
              src={event.imageUrl}
              alt=""
              fill
              sizes="(min-width: 1024px) 380px, 100vw"
              priority={priority}
              className="object-cover opacity-50"
            />
          )}
          <div
            className={`pointer-events-none absolute -top-10 -right-8 h-32 w-32 rounded-full blur-3xl ${theme.blobA}`}
          />
          <div className="grain-overlay pointer-events-none absolute inset-0 opacity-40" />

          <div className="relative flex items-center justify-between gap-2">
            <span className="rounded-full border border-white/15 bg-black/25 px-2.5 py-1 text-[11px] font-medium tracking-wide text-white backdrop-blur-md">
              {startsAt.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
              {" · "}
              {startsAt.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
            </span>
            {eventSoldOut ? (
              <span className="glow-hype shrink-0 rounded-full bg-hype px-2.5 py-1 text-[11px] font-semibold tracking-wide text-hype-foreground uppercase">
                Sold out
              </span>
            ) : eventIsHot ? (
              <span className="shrink-0 rounded-full border border-white/15 bg-black/25 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white uppercase backdrop-blur-md">
                🔥 Almost gone
              </span>
            ) : null}
          </div>

          <h2 className="relative mt-10 text-xl leading-tight font-semibold tracking-tight text-balance text-white drop-shadow-sm">
            {event.name}
          </h2>
          <p className="relative mt-1 truncate text-sm text-white/70">{event.venueName}</p>
        </div>

        {/* Stub: per-tier price + availability */}
        <div className="flex flex-1 flex-col p-4">
          <ul className="flex flex-col gap-2.5">
            {tiers.map((tier) => {
              const remaining = byTierId.get(tier.id)?.available ?? 0;
              const level = urgencyLevel(remaining);
              const soldOut = level === "soldOut";
              const barPercent = urgencyBarPercent(remaining, tier.capacity);

              return (
                <li key={tier.id} className={soldOut ? "opacity-40" : ""}>
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="flex items-center gap-2 font-medium">
                      <span className={`h-2 w-2 rounded-full ${tierDotClass(tier)}`} />
                      {tier.name}
                    </span>
                    <span className="font-mono text-[13px] font-semibold">
                      {formatMoney(tier.priceCents, tier.currency)}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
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
                </li>
              );
            })}
          </ul>

          <div className="mt-4 flex items-center justify-between border-t border-border pt-3.5">
            <span className="text-xs text-muted">
              {cheapestTier !== null && !eventSoldOut ? (
                <>
                  from{" "}
                  <span className="font-mono font-semibold text-foreground">
                    {formatMoney(cheapestTier.priceCents, cheapestTier.currency)}
                  </span>
                </>
              ) : eventSoldOut ? (
                "Unavailable"
              ) : null}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 text-sm font-semibold transition-colors ${
                eventSoldOut ? "text-muted" : "text-accent group-hover:text-foreground"
              }`}
            >
              {eventSoldOut ? "Sold out" : "Get tickets"}
              {!eventSoldOut && (
                <span
                  aria-hidden
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                >
                  →
                </span>
              )}
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
