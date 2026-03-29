import type { RelativeCorrelationResponse } from "@/lib/types/api";
import {
  getCorrelationCellStyle,
  getCorrelationTextColor,
} from "@/lib/utils/correlation-colors";

interface SelectedMatrixCell {
  targetAsset: string;
  window: number;
}

interface CorrelationMatrixProps {
  data: RelativeCorrelationResponse | null;
  windows: number[];
  isLoading: boolean;
  onCellSelect: (selection: SelectedMatrixCell) => void;
  selectedCell: SelectedMatrixCell | null;
  assetLabelMap: Record<string, string>;
}

function formatTickerFallback(symbol: string): string {
  if (!symbol) {
    return symbol;
  }

  if (symbol === "DX-Y.NYB") {
    return "DXY";
  }

  return symbol.replace(/^\^/, "").replace(/=X$/, "").replace(/-USD$/, "");
}

function getDisplayTicker(symbol: string, assetLabelMap: Record<string, string>): string {
  return assetLabelMap[symbol] ?? formatTickerFallback(symbol);
}

function formatValue(value: number | null): string {
  if (value === null || Number.isNaN(value)) {
    return "N/A";
  }

  return value.toFixed(2);
}

function SkeletonRow({ windows }: { windows: number[] }) {
  return (
    <tr className="border-b border-slate-800/80">
      <td className="px-3 py-3">
        <div className="h-4 w-24 animate-pulse rounded bg-slate-800" />
      </td>
      {windows.map((window) => (
        <td key={window} className="px-3 py-3">
          <div className="h-7 w-full animate-pulse rounded bg-slate-800" />
        </td>
      ))}
      <td className="px-3 py-3">
        <div className="h-4 w-full animate-pulse rounded bg-slate-800" />
      </td>
    </tr>
  );
}

export function CorrelationMatrix({
  data,
  windows,
  isLoading,
  onCellSelect,
  selectedCell,
  assetLabelMap,
}: CorrelationMatrixProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/70">
      <table className="w-full min-w-[760px] border-collapse">
        <thead>
          <tr className="border-b border-slate-800/80 bg-slate-950/90">
            <th className="px-3 py-3 text-left text-xs uppercase tracking-[0.12em] text-slate-400">
              Target Asset
            </th>
            {windows.map((window) => (
              <th
                key={window}
                className="px-3 py-3 text-center text-xs uppercase tracking-[0.12em] text-slate-400"
              >
                {window}D
              </th>
            ))}
            <th className="px-3 py-3 text-left text-xs uppercase tracking-[0.12em] text-slate-400">
              Notes
            </th>
          </tr>
        </thead>

        <tbody>
          {isLoading &&
            Array.from({ length: 4 }).map((_, index) => (
              <SkeletonRow key={`skeleton-${index}`} windows={windows} />
            ))}

          {!isLoading && data && data.rows.length === 0 && (
            <tr>
              <td
                colSpan={windows.length + 2}
                className="px-4 py-12 text-center text-sm text-slate-400"
              >
                No target assets selected.
              </td>
            </tr>
          )}

          {!isLoading &&
            data?.rows.map((row) => (
              <tr key={row.asset} className="border-b border-slate-800/70">
                <td className="px-3 py-3 text-sm font-semibold text-slate-100">
                  {getDisplayTicker(row.asset, assetLabelMap)}
                </td>

                {(() => {
                  const correlationMap = new Map(
                    row.correlations.map((item) => [item.window, item.value] as const),
                  );
                  const shortTermValue = correlationMap.get(15) ?? null;
                  const longTermValue = correlationMap.get(90) ?? null;
                  const hasRegimeShift =
                    shortTermValue !== null &&
                    longTermValue !== null &&
                    Math.abs(shortTermValue - longTermValue) > 0.5;

                  return windows.map((window) => {
                    const value = correlationMap.get(window) ?? null;
                    const showRegimeFlag = hasRegimeShift && (window === 15 || window === 90);
                    const isSelected =
                      selectedCell?.targetAsset === row.asset && selectedCell?.window === window;

                    return (
                      <td key={`${row.asset}-${window}`} className="px-3 py-2">
                        <button
                          type="button"
                          onClick={() => onCellSelect({ targetAsset: row.asset, window })}
                          className={[
                            "relative w-full rounded-md px-2 py-2 text-center text-sm font-semibold transition duration-200 hover:scale-[1.01]",
                            "outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/80",
                            getCorrelationTextColor(value),
                            isSelected
                              ? "ring-2 ring-cyan-300 shadow-[0_0_0_1px_rgba(34,211,238,0.4)]"
                              : "",
                            showRegimeFlag
                              ? "ring-2 ring-amber-300/90 shadow-[0_0_18px_rgba(251,191,36,0.35)]"
                              : "",
                          ].join(" ")}
                          style={getCorrelationCellStyle(value)}
                          title="Click to view rolling correlation history"
                        >
                          {formatValue(value)}
                          {showRegimeFlag && window === 15 && shortTermValue !== null && longTermValue !== null && (
                            <span className="absolute -right-1 -top-1 rounded-full border border-amber-200/80 bg-amber-300 px-1.5 py-0.5 text-[10px] font-bold text-slate-900">
                              {shortTermValue > longTermValue ? "↑" : "↓"}
                            </span>
                          )}
                        </button>
                      </td>
                    );
                  });
                })()}

                <td className="px-3 py-3 text-xs text-slate-400">
                  {(() => {
                    const shortTermValue = row.correlations.find((item) => item.window === 15)?.value;
                    const longTermValue = row.correlations.find((item) => item.window === 90)?.value;
                    const hasRegimeShift =
                      shortTermValue !== null &&
                      shortTermValue !== undefined &&
                      longTermValue !== null &&
                      longTermValue !== undefined &&
                      Math.abs(shortTermValue - longTermValue) > 0.5;

                    if (row.error) {
                      return row.error;
                    }

                    if (hasRegimeShift) {
                      const delta = Math.abs(shortTermValue - longTermValue).toFixed(2);
                      return `Regime shift flagged (|15D-90D| = ${delta})`;
                    }

                    return "OK";
                  })()}
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
