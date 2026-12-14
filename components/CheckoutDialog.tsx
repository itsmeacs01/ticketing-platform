"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, createBooking } from "@/lib/api";
import { createIdempotencyKey } from "@/lib/idempotency";
import { formatMoney } from "@/lib/format";
import { validateCustomer, type CustomerErrors } from "@/lib/validation";
import type { CreateBookingPayload } from "@/lib/types";

export interface CheckoutItem {
  tierId: string;
  name: string;
  priceCents: number;
  currency: string;
  quantity: number;
}

type Status = "idle" | "processing" | "error";

interface ErrorInfo {
  kind: "soldout" | "payment" | "generic";
  message: string;
}

function attemptSignature(payload: CreateBookingPayload): string {
  const items = [...payload.items]
    .sort((a, b) => a.tierId.localeCompare(b.tierId))
    .map((i) => `${i.tierId}:${i.quantity}`)
    .join(",");
  return `${payload.email.trim().toLowerCase()}|${payload.fullName.trim()}|${items}`;
}

export function CheckoutDialog({
  open,
  onClose,
  eventId,
  eventName,
  items,
}: {
  open: boolean;
  onClose: () => void;
  eventId: string;
  eventName: string;
  items: CheckoutItem[];
}) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const attemptRef = useRef<{ key: string; signature: string } | null>(null);

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [fieldErrors, setFieldErrors] = useState<CustomerErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<ErrorInfo | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      emailRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const total = items.reduce((sum, i) => sum + i.priceCents * i.quantity, 0);
  const currency = items[0]?.currency ?? "USD";
  const processing = status === "processing";

  function resolveIdempotencyKey(payload: CreateBookingPayload): string {
    const signature = attemptSignature(payload);
    if (!attemptRef.current || attemptRef.current.signature !== signature) {
      attemptRef.current = { key: createIdempotencyKey(), signature };
    }
    return attemptRef.current.key;
  }

  function applyServerFieldErrors(apiError: ApiError): boolean {
    if (!apiError.fieldErrors?.length) return false;
    const next: CustomerErrors = {};
    for (const fe of apiError.fieldErrors) {
      if (fe.property === "email") next.email = fe.message;
      else if (fe.property === "fullName") next.fullName = fe.message;
    }
    if (next.email || next.fullName) {
      setFieldErrors(next);
      return true;
    }
    return false;
  }

  async function handleSubmit(formEvent: React.FormEvent) {
    formEvent.preventDefault();
    if (processing) return;

    const clientErrors = validateCustomer({ email, fullName });
    if (clientErrors.email || clientErrors.fullName) {
      setFieldErrors(clientErrors);
      return;
    }

    const payload: CreateBookingPayload = {
      email: email.trim(),
      fullName: fullName.trim(),
      eventId,
      items: items.map((i) => ({ tierId: i.tierId, quantity: i.quantity })),
    };

    setFieldErrors({});
    setError(null);
    setStatus("processing");

    try {
      const booking = await createBooking(payload, resolveIdempotencyKey(payload));
      dialogRef.current?.close();
      router.push(`/bookings/${booking.id}`);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.statusCode === 409) {
          router.refresh();
          setError({
            kind: "soldout",
            message:
              "Those tickets just sold out. We've refreshed availability — close and pick again.",
          });
        } else if (err.statusCode === 402) {
          setError({
            kind: "payment",
            message: "Payment was declined. Please try again.",
          });
        } else if (err.statusCode === 422 && applyServerFieldErrors(err)) {
        } else {
          setError({ kind: "generic", message: err.message });
        }
      } else {
        setError({
          kind: "generic",
          message: "Something went wrong. Please try again.",
        });
      }
      setStatus("error");
    }
  }

  const payLabel =
    error?.kind === "payment" ? "Retry payment" : `Pay ${formatMoney(total, currency)}`;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="checkout-title"
      onClose={onClose}
      onClick={(e) => {
        // Backdrop click (native <dialog> reports the dialog element itself).
        if (e.target === dialogRef.current && !processing) onClose();
      }}
      className="m-auto w-[min(92vw,30rem)] rounded-3xl border border-border-strong bg-surface p-0 text-foreground shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)] backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <form noValidate onSubmit={handleSubmit} className="animate-fade-up p-6 sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] text-foreground/50 uppercase">
              Checkout
            </p>
            <h2 id="checkout-title" className="mt-1 text-xl font-extrabold tracking-tight">
              {eventName}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close checkout"
            onClick={onClose}
            disabled={processing}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-white/5 text-lg text-muted transition-colors hover:bg-white/10 hover:text-foreground disabled:opacity-40"
          >
            ✕
          </button>
        </div>

        <ul className="mt-5 flex flex-col gap-2">
          {items.map((item) => (
            <li
              key={item.tierId}
              className="flex items-center justify-between rounded-lg border border-border bg-surface-2/60 px-3 py-2 text-sm"
            >
              <span className="font-medium">
                {item.name} <span className="text-muted">× {item.quantity}</span>
              </span>
              <span className="font-mono font-bold">
                {formatMoney(item.priceCents * item.quantity, item.currency)}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
          <span className="text-sm text-muted">Total</span>
          <span className="font-mono text-lg font-semibold tabular-nums">
            {formatMoney(total, currency)}
          </span>
        </div>

        <div className="mt-5 flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-bold tracking-wide text-foreground/60 uppercase">
              Email
            </span>
            <input
              ref={emailRef}
              type="email"
              name="email"
              value={email}
              autoComplete="email"
              disabled={processing}
              aria-invalid={Boolean(fieldErrors.email)}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
              }}
              placeholder="you@example.com"
              className="rounded-lg border border-border bg-surface-2 px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted/60 focus:border-accent focus:ring-2 focus:ring-accent/30 disabled:opacity-60 aria-[invalid=true]:border-hype"
            />
            {fieldErrors.email && (
              <span className="text-xs font-semibold text-hype">{fieldErrors.email}</span>
            )}
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-bold tracking-wide text-foreground/60 uppercase">
              Full name
            </span>
            <input
              type="text"
              name="fullName"
              value={fullName}
              autoComplete="name"
              disabled={processing}
              aria-invalid={Boolean(fieldErrors.fullName)}
              onChange={(e) => {
                setFullName(e.target.value);
                if (fieldErrors.fullName)
                  setFieldErrors((p) => ({ ...p, fullName: undefined }));
              }}
              placeholder="Jane Doe"
              className="rounded-lg border border-border bg-surface-2 px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted/60 focus:border-accent focus:ring-2 focus:ring-accent/30 disabled:opacity-60 aria-[invalid=true]:border-hype"
            />
            {fieldErrors.fullName && (
              <span className="text-xs font-semibold text-hype">{fieldErrors.fullName}</span>
            )}
          </label>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-hype/10 px-3 py-2 text-sm font-semibold text-hype"
          >
            {error.message}
          </p>
        )}

        <button
          type="submit"
          disabled={processing}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-accent py-3 text-sm font-semibold text-accent-foreground transition-all duration-200 hover:shadow-[0_12px_30px_-10px] hover:shadow-accent/60 disabled:cursor-not-allowed disabled:opacity-70 disabled:shadow-none"
        >
          {processing ? (
            <>
              <span
                aria-hidden
                className="h-4 w-4 animate-spin rounded-full border-2 border-accent-foreground/40 border-t-accent-foreground"
              />
              Processing payment…
            </>
          ) : (
            payLabel
          )}
        </button>

        <p className="mt-3 text-center text-[11px] text-foreground/40">
          Simulated payment · no real card is charged
        </p>
      </form>
    </dialog>
  );
}
