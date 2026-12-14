"use client";

import { useEffect, useState, type ReactNode } from "react";

const AUTOPLAY_MS = 5000;

export function EventSlider({
  count,
  children,
}: {
  count: number;
  children: ReactNode[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || count <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((i) => (i + 1) % count);
    }, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [isPaused, count, activeIndex]);

  function goTo(index: number) {
    setActiveIndex(((index % count) + count) % count);
  }

  if (count === 0) return null;

  return (
    <section
      className="relative overflow-hidden rounded-3xl border border-border bg-surface"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div
        className="flex transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {children}
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous event"
            onClick={() => goTo(activeIndex - 1)}
            className="absolute top-1/2 left-4 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/40 text-lg text-white backdrop-blur-md transition-colors hover:bg-black/60"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Next event"
            onClick={() => goTo(activeIndex + 1)}
            className="absolute top-1/2 right-4 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/40 text-lg text-white backdrop-blur-md transition-colors hover:bg-black/60"
          >
            ›
          </button>

          <div className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5">
            {Array.from({ length: count }).map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => goTo(i)}
                className={`h-1 rounded-full transition-all duration-300 ${
                  i === activeIndex ? "w-7 bg-white" : "w-1.5 bg-white/35 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
