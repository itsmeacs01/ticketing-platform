import { EventCardSkeleton } from "@/components/EventCardSkeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16">
      <div className="mb-6 h-10 w-80 max-w-full animate-pulse rounded-lg bg-white/5" />
      <div className="mb-12 h-56 animate-pulse rounded-3xl bg-white/5" />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <EventCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
