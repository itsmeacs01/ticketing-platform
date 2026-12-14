import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-start gap-4 px-5 py-28 sm:px-6">
      <span className="font-mono text-sm font-medium text-accent">404</span>
      <h1 className="text-3xl font-semibold tracking-tight text-balance">
        This page took an early intermission.
      </h1>
      <p className="text-sm text-muted">
        The event or booking you&apos;re looking for doesn&apos;t exist, or it may
        have been removed.
      </p>
      <Link
        href="/"
        className="mt-2 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground transition-all duration-200 hover:shadow-[0_12px_30px_-10px] hover:shadow-accent/60"
      >
        Browse events
        <span aria-hidden>→</span>
      </Link>
    </div>
  );
}
