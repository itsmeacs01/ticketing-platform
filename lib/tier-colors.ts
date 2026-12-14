import type { TicketTier } from "./types";

type TierKey = "vip" | "frontrow" | "ga";

const TIER_CLASS: Record<TierKey, string> = {
  vip: "bg-tier-vip text-tier-vip-foreground",
  frontrow: "bg-tier-frontrow text-tier-frontrow-foreground",
  ga: "bg-tier-ga text-tier-ga-foreground",
};

const TIER_GLOW_CLASS: Record<TierKey, string> = {
  vip: "glow-vip",
  frontrow: "glow-frontrow",
  ga: "glow-ga",
};

const TIER_BAR_CLASS: Record<TierKey, string> = {
  vip: "bg-tier-vip",
  frontrow: "bg-tier-frontrow",
  ga: "bg-tier-ga",
};

const TIER_IMAGE: Record<TierKey, string> = {
  vip: "/tiers/vip.jpg",
  frontrow: "/tiers/front-row.jpg",
  ga: "/tiers/ga.jpg",
};

const FALLBACK_CLASS = "bg-foreground/10 text-foreground";
const FALLBACK_BAR_CLASS = "bg-foreground/40";

function normalizeTierKey(
  tier: Pick<TicketTier, "code" | "name">,
): TierKey | null {
  const raw = (tier.code || tier.name).toLowerCase().replace(/[\s_-]/g, "");
  if (raw.includes("vip")) return "vip";
  if (raw.includes("front")) return "frontrow";
  if (raw.includes("ga") || raw.includes("general")) return "ga";
  return null;
}

export function tierColorClasses(tier: Pick<TicketTier, "code" | "name">): string {
  const key = normalizeTierKey(tier);
  return key ? TIER_CLASS[key] : FALLBACK_CLASS;
}

export function tierGlowClass(tier: Pick<TicketTier, "code" | "name">): string {
  const key = normalizeTierKey(tier);
  return key ? TIER_GLOW_CLASS[key] : "";
}

export function tierBarClass(tier: Pick<TicketTier, "code" | "name">): string {
  const key = normalizeTierKey(tier);
  return key ? TIER_BAR_CLASS[key] : FALLBACK_BAR_CLASS;
}

export function tierDotClass(tier: Pick<TicketTier, "code" | "name">): string {
  return tierBarClass(tier);
}

export function tierImageUrl(tier: Pick<TicketTier, "code" | "name">): string | null {
  const key = normalizeTierKey(tier);
  return key ? TIER_IMAGE[key] : null;
}
