export function EventCardSkeleton() {
  return (
    <article className="animate-pulse overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="h-36 bg-white/5" />
      <div className="p-4">
        <ul className="flex flex-col gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <li key={i} className="h-7 rounded bg-white/5" />
          ))}
        </ul>
        <div className="mt-4 h-10 rounded bg-white/5" />
      </div>
    </article>
  );
}
