import type { DomainOverviewResponse } from "@/lib/types/api";
import { OverviewLineChart } from "@/components/charts/overview-line-chart";

interface DomainOverviewProps {
  domainLabel: string;
  overview: DomainOverviewResponse | null;
  isLoading: boolean;
}

function formatAsPct(changePct: number): string {
  const sign = changePct > 0 ? "+" : "";
  return `${sign}${changePct.toFixed(1)}%`;
}

function formatTimestamp(timestamp: string): string {
  return new Date(timestamp).toLocaleString();
}

export function DomainOverview({
  domainLabel,
  overview,
  isLoading,
}: DomainOverviewProps) {
  if (isLoading) {
    return (
      <section className="flex min-h-[420px] items-center justify-center rounded-xl border border-slate-800 bg-slate-900/60">
        <p className="text-sm text-slate-400">Loading domain analytics...</p>
      </section>
    );
  }

  if (!overview) {
    return (
      <section className="flex min-h-[420px] items-center justify-center rounded-xl border border-rose-500/35 bg-rose-950/20">
        <p className="text-sm text-rose-200">No analytics data available.</p>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <header className="rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3 sm:px-5">
        <h2 className="text-lg font-semibold text-slate-100">{domainLabel} Overview</h2>
        <p className="mt-1 text-xs text-slate-400">
          Last generated: {formatTimestamp(overview.generated_at)}
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {overview.kpis.map((kpi) => {
          const positive = kpi.change_pct >= 0;
          return (
            <article
              key={kpi.id}
              className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"
            >
              <p className="text-xs uppercase tracking-[0.12em] text-slate-400">{kpi.label}</p>
              <p className="mt-2 text-2xl font-semibold text-slate-100">{kpi.value}</p>
              <p
                className={[
                  "mt-1 text-sm font-medium",
                  positive ? "text-emerald-300" : "text-rose-300",
                ].join(" ")}
              >
                {formatAsPct(kpi.change_pct)}
              </p>
            </article>
          );
        })}
      </div>

      <article className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-300">
            Trend Snapshot (30D)
          </h3>
          <p className="text-xs text-slate-400">
            {overview.series.length} points
          </p>
        </div>

        <OverviewLineChart points={overview.series} />
      </article>
    </section>
  );
}
