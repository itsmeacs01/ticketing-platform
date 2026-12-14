import Image from "next/image";
import Link from "next/link";
import { getAvailability } from "@/lib/api";
import { bannerTheme } from "@/lib/banner-theme";
import { formatMoney } from "@/lib/format";
import { urgencyLevel } from "@/lib/urgency";
import type { Event } from "@/lib/types";

export async function EventSlide({
  event,
  priority = false,
}: {
  event: Event;
  priority?: boolean;
}) {
  const availability = await getAvailability(event.slug);
  const byTierId = new Map(availability.map((a) => [a.tierId, a]));
  const tiers = event.ticketTiers ?? [];
  const theme = bannerTheme(event.id);
  const startsAt = new Date(event.startsAt);

  const minRemaining = Math.min(
    ...tiers.map((tier) => byTierId.get(tier.id)?.available ?? 0),
  );
  const eventIsHot =
    Number.isFinite(minRemaining) && urgencyLevel(minRemaining) === "critical";
  const eventSoldOut =
    tiers.length > 0 &&
    tiers.every((tier) => (byTierId.get(tier.id)?.available ?? 0) <= 0);
  const cheapestTier = tiers.length
    ? tiers.reduce((min, tier) => (tier.priceCents < min.priceCents ? tier : min))
    : null;

  return (
    <div
      className={`relative w-full shrink-0 overflow-hidden bg-gradient-to-br px-6 py-12 sm:px-12 sm:py-20 ${theme.gradient}`}
    >
      {event.imageUrl && (
        <Image
          src={event.imageUrl}
          alt=""
          fill
          sizes="100vw"
          priority={priority}
          className="object-cover opacity-45"
        />
      )}
      <div
        className={`pointer-events-none absolute -top-20 -right-12 h-64 w-64 rounded-full blur-3xl ${theme.blobA}`}
      />
      <div
        className={`pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full blur-3xl ${theme.blobB}`}
      />
      <div className="grain-overlay pointer-events-none absolute inset-0 opacity-40" />

      <span className="relative flex w-fit items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium tracking-wide text-white backdrop-blur-md">
        <span className="h-1.5 w-1.5 animate-pulse-ring rounded-full bg-hype" />
        Featured
      </span>

      <h2 className="relative mt-4 max-w-2xl text-3xl leading-[1.05] font-semibold tracking-tight text-balance text-white drop-shadow-sm sm:text-5xl">
        {event.name}
      </h2>
      <p className="relative mt-3 max-w-xl text-sm text-white/75 sm:text-base">
        {event.venueName} ·{" "}
        {startsAt.toLocaleDateString(undefined, {
          month: "long",
          day: "numeric",
          year: "numeric",
        })}
      </p>

      <div className="relative mt-7 flex flex-wrap items-center gap-3">
        <Link
          href={`/events/${event.slug}`}
          className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition-transform duration-200 hover:scale-[1.03]"
        >
          {eventSoldOut ? "View event" : "Get tickets"}
          <span aria-hidden>→</span>
        </Link>
        {cheapestTier !== null && !eventSoldOut && (
          <span className="text-sm font-medium text-white/80">
            from{" "}
            <span className="font-semibold text-white">
              {formatMoney(cheapestTier.priceCents, cheapestTier.currency)}
            </span>
          </span>
        )}
        {eventSoldOut ? (
          <span className="glow-hype flex w-fit items-center rounded-full bg-hype px-3 py-1 text-[11px] font-semibold tracking-wide text-hype-foreground uppercase">
            Sold out
          </span>
        ) : eventIsHot ? (
          <span className="flex w-fit items-center gap-1.5 rounded-full border border-white/15 bg-black/25 px-3 py-1 text-[11px] font-semibold tracking-wide text-white uppercase backdrop-blur-md">
            🔥 Almost gone
          </span>
        ) : null}
      </div>
    </div>
  );
}
