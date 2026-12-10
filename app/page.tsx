import { ReferenceGuide } from "@/app/components/ReferenceGuide";
import { TradingWorkspace } from "@/app/components/TradingWorkspace";

const NAV_LINKS = [
  { href: "#calculator", label: "Calculator" },
  { href: "#notes", label: "Notes" },
  { href: "#videos", label: "Videos" },
  { href: "#formula", label: "Formula" },
  { href: "#quick-reference", label: "Pip Table" },
  { href: "#sl-tp-examples", label: "SL / TP" },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <header className="sticky top-0 z-20 border-b border-zinc-200/80 bg-white/90 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/90">
        <div className="mx-auto max-w-5xl px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 font-extrabold text-zinc-950 shadow-sm"
              >
                Au
              </div>
              <div>
                <h1 className="text-base font-extrabold tracking-tight text-zinc-900 sm:text-lg dark:text-zinc-50">
                  XAUUSD P/L Calculator
                </h1>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Gold pip calculator &amp; quick trade notes
                </p>
              </div>
            </div>
          </div>

          <nav
            aria-label="Quick section jump"
            className="mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="shrink-0 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-amber-500/50 hover:bg-amber-500/10 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-5 sm:py-7">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <TradingWorkspace />
          <ReferenceGuide />
        </div>
      </main>
    </div>
  );
}
