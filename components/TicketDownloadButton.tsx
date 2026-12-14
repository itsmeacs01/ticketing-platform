"use client";

import { useState } from "react";
import type { Booking } from "@/lib/types";

type Status = "idle" | "generating" | "done" | "error";

export function TicketDownloadButton({ booking }: { booking: Booking }) {
  const [status, setStatus] = useState<Status>("idle");

  async function download() {
    setStatus("generating");
    try {
      const { downloadTicketFilename, generateTicketPdf } = await import(
        "@/lib/ticket-pdf"
      );
      const blob = await generateTicketPdf(booking);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = downloadTicketFilename(booking);
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  return (
    <button
      type="button"
      onClick={() => void download()}
      disabled={status === "generating"}
      className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-all duration-200 hover:shadow-[0_12px_30px_-10px] hover:shadow-accent/60 disabled:cursor-not-allowed disabled:opacity-70"
    >
      {status === "generating" ? (
        <svg
          className="h-4 w-4 animate-spin"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path
            className="opacity-85"
            fill="currentColor"
            d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4Z"
          />
        </svg>
      ) : (
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3v12" />
          <path d="m7 10 5 5 5-5" />
          <path d="M5 19h14" />
        </svg>
      )}
      {status === "generating"
        ? "Preparing…"
        : status === "done"
          ? "Download again"
          : status === "error"
            ? "Retry download"
            : "Download ticket"}
    </button>
  );
}
