export default function BookingLoading() {
  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:py-14">
      <div className="overflow-hidden rounded-3xl border border-border bg-surface">
        <div className="h-40 animate-pulse bg-white/5" />
        <div className="space-y-4 p-6 sm:p-8">
          <div className="h-5 w-2/3 animate-pulse rounded bg-white/5" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-white/5" />
          <div className="h-4 w-full animate-pulse rounded bg-white/5" />
          <div className="h-12 w-full animate-pulse rounded bg-white/5" />
        </div>
      </div>
    </div>
  );
}
