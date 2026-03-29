import Link from "next/link";

import type { DomainSummary } from "@/lib/types/api";

interface TopAppBarProps {
  domains: DomainSummary[];
  activeDomainId: string;
  onDomainSelect: (domainId: DomainSummary["id"]) => void;
}

export function TopAppBar({
  domains,
  activeDomainId,
  onDomainSelect,
}: TopAppBarProps) {
  return (
    <header className="border-b border-slate-700/60 bg-slate-950/90 px-4 py-3 backdrop-blur sm:px-6">
      <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-cyan-300/80">
            dragon_quant terminal
          </p>
          <h1 className="text-xl font-semibold text-slate-100">
            Quantitative Intelligence Workspace
          </h1>
        </div>

        <nav className="flex flex-wrap gap-2">
          <Link
            href="/relative-analysis"
            className="rounded-md border border-emerald-300/45 bg-emerald-300/10 px-3 py-2 text-sm font-medium text-emerald-100 transition hover:border-emerald-300/70 hover:bg-emerald-300/20"
          >
            Relative Asset Analysis
          </Link>

          {domains.map((domain) => {
            const isActive = domain.id === activeDomainId;
            return (
              <button
                key={domain.id}
                type="button"
                onClick={() => onDomainSelect(domain.id)}
                className={[
                  "rounded-md border px-3 py-2 text-sm font-medium transition",
                  isActive
                    ? "border-cyan-300/60 bg-cyan-300/15 text-cyan-100"
                    : "border-slate-700 bg-slate-900/80 text-slate-300 hover:border-slate-500 hover:text-slate-100",
                ].join(" ")}
              >
                {domain.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
