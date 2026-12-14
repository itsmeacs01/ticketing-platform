"use client";

import { useState } from "react";
import { calendarDataUri } from "@/lib/calendar";
import { CalendarIcon } from "@/components/icons";
import type { Event } from "@/lib/types";

export function AddToCalendarLink({ event }: { event: Event }) {
  const [href, setHref] = useState<string | null>(null);

  return (
    <a
      href={href ?? undefined}
      onClick={(e) => {
        if (href) return;
        e.preventDefault();
        const uri = calendarDataUri(event);
        setHref(uri);
        const link = e.currentTarget;
        requestAnimationFrame(() => link.click());
      }}
      download={`${event.name.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.ics`}
      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/25 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-white backdrop-blur-md transition-colors hover:bg-black/40"
    >
      <CalendarIcon className="h-3.5 w-3.5 shrink-0" />
      Add to calendar
    </a>
  );
}
