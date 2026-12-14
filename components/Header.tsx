import Link from "next/link";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-6">
        <Link
          href="/"
          className="group flex items-center gap-2.5 text-[15px] font-semibold tracking-tight"
        >
          <span className="relative flex h-6 w-6 items-center justify-center rounded-lg bg-background ring-1 ring-inset ring-accent/40 transition-transform duration-300 group-hover:scale-110">
            <svg
              viewBox="0 0 32 32"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path
                d="M8 13a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2 1.6 1.6 0 0 0 0 3.2 1.6 1.6 0 0 0 0 3.2v.6a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2v-.6a1.6 1.6 0 0 0 0-3.2 1.6 1.6 0 0 0 0-3.2Z"
                className="fill-accent"
              />
              <line
                x1="16"
                y1="11.5"
                x2="16"
                y2="20.5"
                className="stroke-background"
                strokeWidth="1.4"
                strokeDasharray="1.6 1.6"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span>
            Ticketing
            <span className="text-accent">.</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1 text-sm text-muted">
          <Link
            href="/"
            className="rounded-full px-3 py-1.5 font-medium transition-colors hover:bg-white/5 hover:text-foreground"
          >
            Events
          </Link>
          <span className="ml-1 hidden items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-tier-ga shadow-[0_0_8px_1px] shadow-tier-ga" />
            2027 season
          </span>
        </nav>
      </div>
    </header>
  );
}
