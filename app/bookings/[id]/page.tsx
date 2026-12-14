import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApiError, getBooking } from "@/lib/api";
import { BookingConfirmation } from "@/components/BookingConfirmation";

export const metadata: Metadata = {
  title: "Booking confirmation",
  robots: { index: false, follow: false },
};

export default async function BookingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const booking = await getBooking(id).catch((err) => {
    if (err instanceof ApiError && (err.statusCode === 404 || err.statusCode === 400)) {
      notFound();
    }
    throw err;
  });

  return <BookingConfirmation booking={booking} />;
}
