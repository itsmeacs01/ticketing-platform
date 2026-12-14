export interface BannerTheme {
  gradient: string;
  blobA: string;
  blobB: string;
}

const BANNER_THEMES: BannerTheme[] = [
  {
    gradient: "from-violet-600/90 via-indigo-800 to-[#0b0d16]",
    blobA: "bg-violet-500/30",
    blobB: "bg-indigo-500/20",
  },
  {
    gradient: "from-sky-500/90 via-blue-800 to-[#07101c]",
    blobA: "bg-sky-400/30",
    blobB: "bg-blue-600/20",
  },
  {
    gradient: "from-amber-500/90 via-orange-800 to-[#140a06]",
    blobA: "bg-amber-400/30",
    blobB: "bg-rose-600/20",
  },
  {
    gradient: "from-emerald-500/90 via-teal-800 to-[#05140f]",
    blobA: "bg-emerald-400/30",
    blobB: "bg-teal-600/20",
  },
  {
    gradient: "from-rose-500/90 via-fuchsia-800 to-[#14081a]",
    blobA: "bg-rose-400/30",
    blobB: "bg-fuchsia-600/20",
  },
];

export function bannerTheme(eventId: string): BannerTheme {
  let hash = 0;
  for (let i = 0; i < eventId.length; i++) {
    hash = (hash * 31 + eventId.charCodeAt(i)) >>> 0;
  }
  return BANNER_THEMES[hash % BANNER_THEMES.length];
}
