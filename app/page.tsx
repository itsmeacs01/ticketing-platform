import { Suspense } from "react";
import { getEvents } from "@/lib/api";
import { EventCard } from "@/components/EventCard";
import { EventCardSkeleton } from "@/components/EventCardSkeleton";
import { EventSlide } from "@/components/EventSlide";
import { EventSlideSkeleton } from "@/components/EventSlideSkeleton";
import { EventSlider } from "@/components/EventSlider";

export default async function Home() {
  const events = await getEvents();

  if (events.length === 0) {
    return (
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 px-4 py-32 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface text-2xl ring-1 ring-border">
          🎫
        </div>
        <h1 className="text-lg font-semibold">No events on sale right now</h1>
        <p className="max-w-sm text-sm text-muted">
          Check back soon — new shows go live regularly.
        </p>
      </div>
    );
  }

  const soldCount = events.length;

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16">
      {/* Editorial hero */}
      <section className="mb-12 sm:mb-16">
        <div className="flex items-center gap-2.5 text-xs font-medium tracking-wide text-muted">
          <span className="flex h-1.5 w-1.5 animate-pulse-ring rounded-full bg-hype" />
          Live now · {soldCount} shows on sale
        </div>
        <h1 className="text-display mt-5 max-w-3xl text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl">
          The night is young.
          <br className="hidden sm:block" /> Book the moment.
        </h1>
        <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-muted">
          VIP, Front Row, or General Admission — real-time availability, no
          queues, no account. Pick your seats and you&apos;re in.
        </p>
      </section>

      <EventSlider count={events.length}>
        {events.map((event, i) => (
          <Suspense key={event.id} fallback={<EventSlideSkeleton />}>
            <EventSlide event={event} priority={i === 0} />
          </Suspense>
        ))}
      </EventSlider>

      <div className="mt-14 mb-6 flex items-end justify-between gap-3 sm:mt-20">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-balance">
            All events
          </h2>
          <p className="mt-1 text-sm text-muted">Every show currently on sale.</p>
        </div>
        <span className="rounded-full border border-border px-3 py-1 text-xs font-medium text-muted">
          {events.length} result{events.length === 1 ? "" : "s"}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((event, i) => (
          <div
            key={event.id}
            className="animate-fade-up"
            style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}
          >
            <Suspense fallback={<EventCardSkeleton />}>
              <EventCard event={event} priority={i === 0} />
            </Suspense>
          </div>
        ))}
      </div>
    </div>
  );
}
