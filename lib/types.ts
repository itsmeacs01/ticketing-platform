export type EventStatus = "DRAFT" | "PUBLISHED" | "CANCELLED";

export interface TicketTier {
  id: string;
  eventId: string;
  code: string;
  name: string;
  description?: string;
  priceCents: number;
  currency: string;
  maxPerBooking: number;
  displayOrder: number;
  capacity?: number;
  saleStartsAt?: string;
  saleEndsAt?: string;
}

export interface Event {
  id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  venueName: string;
  venueAddress: string;
  latitude?: number;
  longitude?: number;
  startsAt: string;
  endsAt: string;
  bookingStartsAt: string;
  bookingEndsAt: string;
  timezone: string;
  status: EventStatus;
  ticketTiers?: TicketTier[];
}

export interface TierAvailability {
  tierId: string;
  name: string;
  priceCents: number;
  currency: string;
  maxPerBooking: number;
  available: number;
}

export type BookingStatus = "PENDING" | "CONFIRMED" | "CANCELLED";
export type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED";

export interface BookingItem {
  id: string;
  bookingId: string;
  eventId: string;
  tierId: string;
  quantity: number;
  unitPriceCents: number;
  subtotalCents: number;
  tier?: TicketTier;
}

export interface Booking {
  id: string;
  userId: string;
  eventId: string;
  currency: string;
  status: BookingStatus;
  totalCents: number;
  idempotencyKey: string;
  requestHash?: string;
  paymentStatus: PaymentStatus;
  paymentRef?: string;
  expiresAt?: string;
  items?: BookingItem[];
  event?: Event;
}

export interface CreateBookingItemInput {
  tierId: string;
  quantity: number;
}

export interface CreateBookingPayload {
  email: string;
  fullName: string;
  eventId: string;
  items: CreateBookingItemInput[];
}
