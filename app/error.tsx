"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div
      role="alert"
      className="mx-auto flex max-w-xl flex-col items-start gap-4 px-5 py-20 sm:px-6"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-surface text-xl">
        ⚠️
      </span>
      <div>
        <h1 className="text-lg font-semibold">Something went wrong</h1>
        <p className="mt-1 text-sm text-muted">
          {error.message || "We couldn't load this page. Please try again."}
        </p>
      </div>
      <button
        onClick={() => reset()}
        className="rounded-full border border-border bg-white/5 px-4 py-2 text-sm font-medium transition-colors hover:border-border-strong hover:bg-white/10"
      >
        Try again
      </button>
    </div>
  );
}
