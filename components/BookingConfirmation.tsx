import Image from "next/image";
import Link from "next/link";
import { bannerTheme } from "@/lib/banner-theme";
import { formatMoney } from "@/lib/format";
import { tierColorClasses } from "@/lib/tier-colors";
import { TicketDownloadButton } from "@/components/TicketDownloadButton";
import { TicketQrCode } from "@/components/TicketQrCode";
import type { Booking } from "@/lib/types";

const STATUS_COPY: Record<
  Booking["status"],
  { label: string; tone: string; headline: string; blurb: string; icon: string }
> = {
  CONFIRMED: {
    label: "Confirmed",
    tone: "bg-tier-ga text-tier-ga-foreground",
    headline: "You're going! 🎉",
    blurb: "Your tickets are confirmed. A copy of this stub is your proof of purchase.",
    icon: "✓",
  },
  PENDING: {
    label: "Pending",
    tone: "bg-tier-vip text-tier-vip-foreground",
    headline: "Almost there",
    blurb: "This booking is still being processed.",
    icon: "…",
  },
  CANCELLED: {
    label: "Cancelled",
    tone: "bg-hype text-hype-foreground",
    headline: "Booking cancelled",
    blurb: "This booking was cancelled and no tickets are held.",
    icon: "✕",
  },
};

export function BookingConfirmation({ booking }: { booking: Booking }) {
  const status = STATUS_COPY[booking.status];
  const theme = bannerTheme(booking.eventId);
  const event = booking.event;
  const items = booking.items ?? [];
  const startsAt = event ? new Date(event.startsAt) : null;
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:py-14">
      {/* Top bar: back link + primary download action, always in view */}
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground/60 transition-colors hover:text-foreground"
        >
          ← Browse more events
        </Link>
        {booking.status === "CONFIRMED" && <TicketDownloadButton booking={booking} />}
      </div>

      <div className="animate-fade-up overflow-hidden rounded-3xl border border-border bg-surface shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]">
        {/* Hero: event art, status badge, headline */}
        <div className={`relative overflow-hidden bg-gradient-to-br ${theme.gradient}`}>
          {event?.imageUrl && (
            <Image
              src={event.imageUrl}
              alt=""
              fill
              priority
              sizes="(min-width: 640px) 576px, 100vw"
              className="object-cover opacity-45"
            />
          )}
          <div className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-surface via-transparent to-black/10`} />
          <div className="grain-overlay pointer-events-none absolute inset-0 opacity-30" />

          <div className="relative p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20 text-xl font-black text-white backdrop-blur-sm">
                {status.icon}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold tracking-wide uppercase ${status.tone}`}
              >
                {status.label}
              </span>
            </div>
            <h1 className="mt-10 text-2xl font-extrabold text-balance text-white drop-shadow-sm sm:text-3xl">
              {status.headline}
            </h1>
            <p className="mt-1.5 text-sm font-medium text-white/80">{status.blurb}</p>
          </div>
        </div>

        {/* Body: event + line items */}
        <div className="p-6 sm:p-8">
          {event && (
            <div className="mb-5">
              <p className="text-[11px] font-bold tracking-[0.2em] text-foreground/50 uppercase">
                Event
              </p>
              <p className="mt-1 text-lg font-extrabold tracking-tight">{event.name}</p>
              <p className="text-sm text-foreground/60">
                {event.venueName} · {event.venueAddress}
              </p>
              {startsAt && (
                <p className="mt-1 text-sm font-semibold text-foreground/80">
                  {startsAt.toLocaleDateString(undefined, {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                  {" · "}
                  {startsAt.toLocaleTimeString(undefined, {
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </p>
              )}
            </div>
          )}

          <ul className="flex flex-col gap-2">
            {items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2">
                  {item.tier && (
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-bold ${tierColorClasses(item.tier)}`}
                    >
                      {item.tier.name}
                    </span>
                  )}
                  <span className="font-semibold text-foreground/70">× {item.quantity}</span>
                </span>
                <span className="font-mono font-bold">
                  {formatMoney(item.subtotalCents, booking.currency)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <span className="pointer-events-none absolute top-0 -left-3 h-6 w-6 -translate-y-1/2 rounded-full bg-background" />
          <span className="pointer-events-none absolute top-0 -right-3 h-6 w-6 -translate-y-1/2 rounded-full bg-background" />
          <div className="ticket-perforation mx-6 sm:mx-8" />
        </div>
        <div className="p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold tracking-wide text-foreground/60 uppercase">
              Total paid
            </span>
            <span className="font-mono text-2xl font-extrabold">
              {formatMoney(booking.totalCents, booking.currency)}
            </span>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
            <div>
              <dt className="font-bold tracking-wide text-foreground/50 uppercase">Payment</dt>
              <dd className="mt-0.5 font-semibold">{booking.paymentStatus}</dd>
            </div>
            {booking.paymentRef && (
              <div className="col-span-2">
                <dt className="font-bold tracking-wide text-foreground/50 uppercase">Reference</dt>
                <dd className="mt-0.5 font-mono break-all">{booking.paymentRef}</dd>
              </div>
            )}
          </dl>

          <div className="mt-6 flex items-center gap-4 rounded-xl border border-border bg-surface-2 p-4">
            <TicketQrCode bookingId={booking.id} />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold tracking-[0.2em] text-foreground/50 uppercase">
                Entry pass
              </p>
              <p className="mt-1 text-sm font-bold">
                Admits {totalQuantity} {totalQuantity === 1 ? "guest" : "guests"}
              </p>
              <p className="mt-1 text-xs text-foreground/50">Scan at the door to check in.</p>
            </div>
          </div>

          <div className="barcode-pattern mt-4 h-10 w-full rounded-lg border border-border bg-surface-2" />
        </div>
      </div>
    </div>
  );
}
