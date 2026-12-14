"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

export function TicketQrCode({ bookingId }: { bookingId: string }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const bookingUrl = `${window.location.origin}/bookings/${bookingId}`;
    QRCode.toDataURL(bookingUrl, { margin: 1, width: 160 })
      .then((url) => {
        if (!cancelled) setDataUrl(url);
      })
      .catch(() => {
      });
    return () => {
      cancelled = true;
    };
  }, [bookingId]);

  return (
    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-white p-1.5">
      {dataUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={dataUrl} alt="Booking QR code" className="h-full w-full" />
      ) : (
        <div className="h-full w-full animate-pulse rounded bg-black/10" />
      )}
    </div>
  );
}
