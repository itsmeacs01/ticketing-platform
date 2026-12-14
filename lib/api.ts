import { cache } from "react";
import type {
  Booking,
  CreateBookingPayload,
  Event,
  TierAvailability,
} from "./types";

if (!process.env.NEXT_PUBLIC_API_URL) {
  throw new Error(
    "NEXT_PUBLIC_API_URL is required but was not set. Configure it in the environment before starting the app.",
  );
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, "");

interface FieldError {
  property: string;
  message: string;
}

export class ApiError extends Error {
  statusCode: number;
  fieldErrors?: FieldError[];

  constructor(
    statusCode: number,
    message: string,
    fieldErrors?: FieldError[],
  ) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.fieldErrors = fieldErrors;
  }
}

function normalizeError(status: number, body: unknown): ApiError {
  const payload = (body ?? {}) as Record<string, unknown>;

  if (Array.isArray(payload.errors)) {
    const errors = payload.errors as FieldError[];
    return new ApiError(
      status,
      errors[0]?.message ?? "Validation failed",
      errors,
    );
  }

  if (typeof payload.error === "string") {
    const message = payload.message;
    return new ApiError(
      status,
      Array.isArray(message)
        ? (message[0] ?? payload.error)
        : String(message ?? payload.error),
    );
  }

  return new ApiError(
    status,
    typeof payload.message === "string"
      ? payload.message
      : `Request failed with status ${status}`,
  );
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw normalizeError(res.status, body);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

export function getEvents() {
  return request<Event[]>("/events", { next: { revalidate: 30 } });
}

export function getEvent(slug: string) {
  return request<Event>(`/events/${slug}`, { next: { revalidate: 30 } });
}

export const getAvailability = cache(function getAvailability(
  slug: string,
) {
  return request<TierAvailability[]>(`/events/${slug}/availability`, {
    cache: "no-store",
  });
});

export function createBooking(
  payload: CreateBookingPayload,
  idempotencyKey: string,
) {
  return request<Booking>("/bookings", {
    method: "POST",
    headers: { "Idempotency-Key": idempotencyKey },
    body: JSON.stringify(payload),
  });
}

export function getBooking(id: string) {
  return request<Booking>(`/bookings/${id}`, { cache: "no-store" });
}

export function getBookingsByEmail(email: string) {
  return request<Booking[]>(`/bookings?email=${encodeURIComponent(email)}`, {
    cache: "no-store",
  });
}
