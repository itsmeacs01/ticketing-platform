import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { ApiError, getAvailability, getEvent } from "@/lib/api";
import { bannerTheme } from "@/lib/banner-theme";
import { AddToCalendarLink } from "@/components/AddToCalendarLink";
import { directionsUrl } from "@/lib/maps";
import { TierSelector } from "@/components/TierSelector";
import { CalendarIcon, ClockIcon, PinIcon } from "@/components/icons";
import { urgencyLevel } from "@/lib/urgency";
import { SITE_URL } from "@/lib/site";
import type { Event, TicketTier } from "@/lib/types";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const event = await getEvent(slug).catch(() => null);
  if (!event) return {};

  const title = event.name;
  const description =
    event.description ??
    `${event.name} at ${event.venueName}, ${event.venueAddress}. Book VIP, Front Row, or GA tickets now.`;

  return {
    title,
    description,
    alternates: { canonical: `/events/${event.slug}` },
    openGraph: {
      type: "website",
      title,
      description,
      url: `/events/${event.slug}`,
      images: event.imageUrl ? [{ url: event.imageUrl }] : undefined,
    },
    twitter: {
      card: event.imageUrl ? "summary_large_image" : "summary",
      title,
      description,
      images: event.imageUrl ? [event.imageUrl] : undefined,
    },
  };
}

function eventJsonLd(event: Event) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.name,
    description: event.description,
    startDate: event.startsAt,
    endDate: event.endsAt,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    url: `${SITE_URL}/events/${event.slug}`,
    image: event.imageUrl,
    location: {
      "@type": "Place",
      name: event.venueName,
      address: event.venueAddress,
      ...(event.latitude != null && event.longitude != null
        ? {
            geo: {
              "@type": "GeoCoordinates",
              latitude: event.latitude,
              longitude: event.longitude,
            },
          }
        : {}),
    },
    offers: (event.ticketTiers ?? []).map((tier) => ({
      "@type": "Offer",
      name: tier.name,
      price: (tier.priceCents / 100).toFixed(2),
      priceCurrency: tier.currency,
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}/events/${event.slug}`,
    })),
  };
}

export default async function EventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const event = await getEvent(slug).catch((err) => {
    if (err instanceof ApiError && err.statusCode === 404) {
      notFound();
    }
    throw err;
  });

  const tiers = event.ticketTiers ?? [];
  const theme = bannerTheme(event.id);

  const startsAt = new Date(event.startsAt);
  const endsAt = new Date(event.endsAt);
  const bookingEndsAt = new Date(event.bookingEndsAt);

  const dateLabel = startsAt.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const timeLabel = `${startsAt.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  })} – ${endsAt.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}`;

  const maps = directionsUrl({
    latitude: event.latitude,
    longitude: event.longitude,
    venueName: event.venueName,
    venueAddress: event.venueAddress,
  });

  return (
    <div className="mx-auto max-w-6xl px-5 py-6 sm:px-6 sm:py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(eventJsonLd(event)).replace(/</g, "\\u003c"),
        }}
      />
      <Link
        href="/"
        className="group mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-foreground"
      >
        <span aria-hidden className="transition-transform duration-200 group-hover:-translate-x-0.5">
          ←
        </span>
        All events
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0">
          <div
            className={`relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br p-6 sm:p-10 ${theme.gradient}`}
          >
            {event.imageUrl && (
              <Image
                src={event.imageUrl}
                alt=""
                fill
                sizes="(min-width: 1024px) 1024px, 100vw"
                priority
                className="object-cover opacity-45"
              />
            )}
            <div
              className={`pointer-events-none absolute -top-16 -right-10 h-56 w-56 rounded-full blur-3xl ${theme.blobA}`}
            />
            <div
              className={`pointer-events-none absolute -bottom-20 -left-14 h-64 w-64 rounded-full blur-3xl ${theme.blobB}`}
            />
            <div className="grain-overlay pointer-events-none absolute inset-0 opacity-40" />

            <div className="relative flex items-start justify-between gap-2">
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium tracking-wide text-white backdrop-blur-md">
                Live event
              </span>
              <Suspense fallback={null}>
                <UrgencyBadge slug={event.slug} tiers={tiers} />
              </Suspense>
            </div>

            <h1 className="relative mt-5 text-3xl leading-[1.08] font-semibold tracking-tight text-balance text-white drop-shadow-sm sm:text-5xl">
              {event.name}
            </h1>
            <p className="relative mt-3 text-sm font-medium text-white/75 sm:text-base">
              {event.venueName} · {event.venueAddress}
            </p>

            <p className="relative mt-5 max-w-full rounded-full border border-white/15 bg-black/25 px-3 py-1.5 text-xs font-medium text-balance text-white backdrop-blur-md sm:w-fit">
              {dateLabel} · {timeLabel}
            </p>

            <div className="relative mt-3 flex flex-wrap items-center gap-2">
              <AddToCalendarLink event={event} />
              <a
                href={maps}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/25 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-white backdrop-blur-md transition-colors hover:bg-black/40"
              >
                <PinIcon className="h-3.5 w-3.5 shrink-0" />
                Get directions
              </a>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <InfoTile icon={<CalendarIcon className="h-4 w-4" />} label="Date & time">
              {dateLabel}
              <span className="block text-muted">{timeLabel}</span>
            </InfoTile>
            <InfoTile icon={<PinIcon className="h-4 w-4" />} label="Venue">
              <a
                href={maps}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-accent"
              >
                {event.venueName}
                <span className="block text-muted">{event.venueAddress}</span>
              </a>
            </InfoTile>
            <InfoTile icon={<ClockIcon className="h-4 w-4" />} label="Booking closes">
              {bookingEndsAt.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
              <span className="block text-muted">
                {bookingEndsAt.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
              </span>
            </InfoTile>
          </div>

          {event.description && (
            <div className="mt-8">
              <h2 className="text-lg font-semibold tracking-tight">About this event</h2>
              <p className="mt-3 leading-relaxed whitespace-pre-line text-muted">
                {event.description}
              </p>
            </div>
          )}
        </div>

        <div className="order-first lg:order-none lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-3xl border border-border bg-surface p-4 sm:p-5">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-lg font-semibold tracking-tight">Choose your tickets</h2>
              <span className="text-xs text-muted">USD · tax incl.</span>
            </div>
            <Suspense fallback={<TierSelectorSkeleton tiers={tiers} />}>
              <AvailableTierSelector
                slug={event.slug}
                eventId={event.id}
                eventName={event.name}
                tiers={tiers}
              />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}

async function UrgencyBadge({
  slug,
  tiers,
}: {
  slug: string;
  tiers: TicketTier[];
}) {
  const availability = await getAvailability(slug);
  const byTierId = new Map(availability.map((a) => [a.tierId, a]));

  const minRemaining = Math.min(
    ...tiers.map((tier) => byTierId.get(tier.id)?.available ?? 0),
  );
  const eventSoldOut =
    tiers.length > 0 &&
    tiers.every((tier) => (byTierId.get(tier.id)?.available ?? 0) <= 0);
  const level = urgencyLevel(Number.isFinite(minRemaining) ? minRemaining : 0);

  if (eventSoldOut) {
    return (
      <span className="glow-hype shrink-0 rounded-full bg-hype px-3 py-1 text-[11px] font-semibold tracking-wide text-hype-foreground uppercase">
        Sold out
      </span>
    );
  }
  if (level === "critical") {
    return (
      <span className="animate-pulse-ring glow-hype shrink-0 rounded-full bg-hype px-3 py-1 text-[11px] font-semibold tracking-wide text-hype-foreground uppercase">
        🔥 Almost gone
      </span>
    );
  }
  return null;
}

async function AvailableTierSelector({
  slug,
  eventId,
  eventName,
  tiers,
}: {
  slug: string;
  eventId: string;
  eventName: string;
  tiers: TicketTier[];
}) {
  const availability = await getAvailability(slug);
  return (
    <TierSelector
      eventId={eventId}
      eventName={eventName}
      tiers={tiers}
      availability={availability}
    />
  );
}

function TierSelectorSkeleton({ tiers }: { tiers: TicketTier[] }) {
  return (
    <div className="animate-pulse">
      <ul className="flex flex-col gap-2">
        {tiers.map((tier) => (
          <li
            key={tier.id}
            className="h-[76px] rounded-xl border border-border bg-surface-2/60"
          />
        ))}
      </ul>
      <div className="mt-5 h-10 rounded bg-white/5" />
      <div className="mt-4 h-11 rounded-full bg-white/5" />
    </div>
  );
}

function InfoTile({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="flex items-center gap-1.5 text-xs font-medium text-muted">
        {icon}
        {label}
      </div>
      <p className="mt-2 text-sm font-semibold">{children}</p>
    </div>
  );
}
