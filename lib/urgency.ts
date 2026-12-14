export type UrgencyLevel = "soldOut" | "critical" | "high" | "normal";

const CRITICAL_REMAINING = 10;
const HIGH_REMAINING = 50;

export function urgencyLevel(remaining: number): UrgencyLevel {
  if (remaining <= 0) return "soldOut";
  if (remaining <= CRITICAL_REMAINING) return "critical";
  if (remaining <= HIGH_REMAINING) return "high";
  return "normal";
}

export function urgencyLabel(level: UrgencyLevel, remaining: number): string {
  switch (level) {
    case "soldOut":
      return "Sold out";
    case "critical":
      return `Only ${remaining} left`;
    case "high":
      return "Selling fast";
    case "normal":
      return `${remaining} left`;
  }
}

export function urgencyBarPercent(remaining: number, capacity?: number): number {
  const scale = capacity && capacity > 0 ? capacity : 500;
  const percentRemaining = Math.min(remaining / scale, 1) * 100;
  return Math.max(0, Math.min(100, percentRemaining));
}
