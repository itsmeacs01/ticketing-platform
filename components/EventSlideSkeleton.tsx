export function EventSlideSkeleton() {
  return (
    <div className="relative w-full shrink-0 animate-pulse overflow-hidden bg-surface-2 px-6 py-12 sm:px-12 sm:py-20">
      <div className="h-4 w-24 rounded-full bg-white/10" />
      <div className="mt-5 h-10 w-2/3 rounded bg-white/10" />
      <div className="mt-3 h-4 w-1/2 rounded bg-white/10" />
      <div className="mt-7 h-10 w-36 rounded-full bg-white/10" />
    </div>
  );
}
