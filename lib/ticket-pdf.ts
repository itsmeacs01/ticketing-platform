import { jsPDF, GState } from "jspdf";
import QRCode from "qrcode";
import { formatMoney } from "./format";
import type { Booking } from "./types";

const INK = "#15161b";
const MUTED = "#6b7280";
const LINE = "#d9dadf";

const STATUS_CHIP: Record<Booking["status"], { label: string; fill: string; text: string }> = {
  CONFIRMED: { label: "CONFIRMED", fill: "#34d8a0", text: "#042219" },
  PENDING: { label: "PENDING", fill: "#f3b23c", text: "#241803" },
  CANCELLED: { label: "CANCELLED", fill: "#ff4d6d", text: "#ffffff" },
};

function drawBarcode(doc: jsPDF, x: number, y: number, width: number, height: number, seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;

  doc.setFillColor(INK);
  let cursor = x;
  while (cursor < x + width - 2) {
    hash = (hash * 1103515245 + 12345) >>> 0;
    const barWidth = 1 + (hash % 3);
    hash = (hash * 1103515245 + 12345) >>> 0;
    if (hash % 3 !== 0) {
      doc.rect(cursor, y, barWidth, height, "F");
    }
    cursor += barWidth + 2;
  }
}

// Fetches the event image and crops it to a cover-fit box via canvas, same
// technique as object-fit: cover on the web hero — the source is same-origin
// (served from /public/events), so there's no CORS/tainted-canvas risk.
async function loadImageCover(url: string, outW: number, outH: number): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    const bitmap = await createImageBitmap(blob);
    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const scale = Math.max(outW / bitmap.width, outH / bitmap.height);
    const sw = outW / scale;
    const sh = outH / scale;
    const sx = (bitmap.width - sw) / 2;
    const sy = (bitmap.height - sh) / 2;
    ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, outW, outH);
    return canvas.toDataURL("image/jpeg", 0.9);
  } catch {
    return null;
  }
}

export async function generateTicketPdf(booking: Booking): Promise<Blob> {
  const event = booking.event;
  const items = booking.items ?? [];
  const bookingUrl = `${window.location.origin}/bookings/${booking.id}`;

  const [qrDataUrl, bannerDataUrl] = await Promise.all([
    QRCode.toDataURL(bookingUrl, { margin: 1, width: 240 }),
    event?.imageUrl ? loadImageCover(event.imageUrl, 1240, 420) : Promise.resolve(null),
  ]);

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 44;
  const bannerHeight = 170;
  const chip = STATUS_CHIP[booking.status];

  if (bannerDataUrl) {
    doc.addImage(bannerDataUrl, "JPEG", 0, 0, pageWidth, bannerHeight);
    doc.saveGraphicsState();
    doc.setGState(new GState({ opacity: 0.6 }));
    doc.setFillColor(8, 9, 12);
    doc.rect(0, bannerHeight - 92, pageWidth, 92, "F");
    doc.restoreGraphicsState();
  } else {
    doc.setFillColor(21, 15, 46);
    doc.rect(0, 0, pageWidth, bannerHeight, "F");
  }

  // Status chip, top-right of the banner.
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  const chipPadding = 8;
  const chipWidth = doc.getTextWidth(chip.label) + chipPadding * 2;
  doc.setFillColor(chip.fill);
  doc.roundedRect(pageWidth - margin - chipWidth, 24, chipWidth, 20, 10, 10, "F");
  doc.setTextColor(chip.text);
  doc.text(chip.label, pageWidth - margin - chipWidth / 2, 24 + 13.5, { align: "center" });

  doc.setTextColor("#ffffff");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text(event?.name ?? "Your ticket", margin, bannerHeight - 54, { maxWidth: pageWidth - margin * 2 - 90 });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  if (event) {
    doc.text(`${event.venueName} · ${event.venueAddress}`, margin, bannerHeight - 34);
    const startsAt = new Date(event.startsAt);
    doc.text(
      `${startsAt.toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      })} · ${startsAt.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}`,
      margin,
      bannerHeight - 17,
    );
  }

  // --- Ticket line items ---
  let y = bannerHeight + 36;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(INK);
  doc.text("Tickets", margin, y);
  y += 12;

  doc.setDrawColor(LINE);
  doc.line(margin, y, pageWidth - margin, y);
  y += 22;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  for (const item of items) {
    const tierName = item.tier?.name ?? "Ticket";
    doc.setTextColor(INK);
    doc.text(tierName, margin, y);
    doc.setTextColor(MUTED);
    doc.text(`× ${item.quantity}`, margin + doc.getTextWidth(tierName) + 8, y);
    doc.setTextColor(INK);
    doc.setFont("helvetica", "bold");
    doc.text(formatMoney(item.subtotalCents, booking.currency), pageWidth - margin, y, {
      align: "right",
    });
    doc.setFont("helvetica", "normal");
    y += 22;
  }

  y += 8;
  doc.setDrawColor(LINE);
  doc.line(margin, y, pageWidth - margin, y);
  y += 28;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(INK);
  doc.text("Total paid", margin, y);
  doc.text(formatMoney(booking.totalCents, booking.currency), pageWidth - margin, y, {
    align: "right",
  });
  y += 30;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(MUTED);
  doc.text(`Payment: ${booking.paymentStatus}`, margin, y);
  if (booking.paymentRef) {
    doc.text(`Reference: ${booking.paymentRef}`, margin, y + 14);
    y += 14;
  }
  y += 24;

  doc.setDrawColor(LINE);
  doc.setLineDashPattern([4, 3], 0);
  doc.line(margin, y, pageWidth - margin, y);
  doc.setLineDashPattern([], 0);
  doc.setFillColor("#ffffff");
  doc.circle(0, y, 10, "F");
  doc.circle(pageWidth, y, 10, "F");
  y += 34;

  const qrSize = 92;
  doc.addImage(qrDataUrl, "PNG", margin, y, qrSize, qrSize);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(INK);
  doc.text("Entry pass", margin + qrSize + 18, y + 14);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(MUTED);
  doc.text("Scan at the door to check in.", margin + qrSize + 18, y + 30);
  doc.setFont("courier", "normal");
  doc.setFontSize(8);
  doc.text(booking.id, margin + qrSize + 18, y + 46, {
    maxWidth: pageWidth - margin - (margin + qrSize + 18),
  });

  drawBarcode(doc, margin, y + qrSize + 22, pageWidth - margin * 2, 32, booking.id);

  return doc.output("blob");
}

export function downloadTicketFilename(booking: Booking): string {
  const base = booking.event?.name ?? "ticket";
  return `${base.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-ticket.pdf`;
}
