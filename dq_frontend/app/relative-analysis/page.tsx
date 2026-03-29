"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { CorrelationHistoryChart } from "@/components/relative/correlation-history-chart";
import { CorrelationMatrix } from "@/components/relative/correlation-matrix";
import { apiClient } from "@/lib/api/client";
import type {
  HistoricalCorrelationResponse,
  RelativeCorrelationResponse,
} from "@/lib/types/api";

type AssetCategory = "crypto" | "equities" | "forex" | "commodities" | "custom";

interface AssetOption {
  symbol: string;
  label: string;
  category: AssetCategory;
}

interface SelectedMatrixCell {
  targetAsset: string;
  window: number;
}

const ASSET_UNIVERSE: AssetOption[] = [
  { symbol: "BTC-USD", label: "BTC", category: "crypto" },
  { symbol: "ETH-USD", label: "ETH", category: "crypto" },
  { symbol: "SOL-USD", label: "SOL", category: "crypto" },
  { symbol: "SPY", label: "SPY", category: "equities" },
  { symbol: "QQQ", label: "QQQ", category: "equities" },
  { symbol: "^GSPC", label: "SPX", category: "equities" },
  { symbol: "DX-Y.NYB", label: "DXY", category: "forex" },
  { symbol: "EURUSD=X", label: "EURUSD", category: "forex" },
  { symbol: "GLD", label: "GLD", category: "commodities" },
  { symbol: "USO", label: "USO", category: "commodities" },
];

const BASE_ASSET_TOGGLES: AssetOption[] = [
  { symbol: "BTC-USD", label: "BTC", category: "crypto" },
  { symbol: "ETH-USD", label: "ETH", category: "crypto" },
  { symbol: "SPY", label: "SPY", category: "equities" },
  { symbol: "^GSPC", label: "SPX", category: "equities" },
];

const CATEGORY_LABELS: Record<AssetCategory, string> = {
  crypto: "Crypto",
  equities: "Equities",
  forex: "Forex",
  commodities: "Commodities",
  custom: "Custom",
};

const CATEGORY_ORDER: AssetCategory[] = [
  "crypto",
  "equities",
  "forex",
  "commodities",
  "custom",
];

const DEFAULT_WINDOWS = [15, 30, 90, 120];
const DEFAULT_TARGETS = ["ETH-USD", "SOL-USD", "SPY", "QQQ", "DX-Y.NYB", "EURUSD=X"];

function normalizeTicker(value: string): string {
  return value.trim().toUpperCase();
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

function toProviderTicker(input: string, displayToProviderMap: Record<string, string>): string {
  const normalized = normalizeTicker(input);
  return displayToProviderMap[normalized] ?? normalized;
}

export default function RelativeAnalysisPage() {
  const [baseAsset, setBaseAsset] = useState("BTC-USD");
  const [baseAssetInput, setBaseAssetInput] = useState("BTC");
  const [targetAssets, setTargetAssets] = useState<string[]>(DEFAULT_TARGETS);
  const [customOptions, setCustomOptions] = useState<AssetOption[]>([]);
  const [selectorQuery, setSelectorQuery] = useState("");
  const [selectorOpen, setSelectorOpen] = useState(false);

  const [matrixData, setMatrixData] = useState<RelativeCorrelationResponse | null>(null);
  const [isMatrixLoading, setIsMatrixLoading] = useState(true);
  const [matrixErrorMessage, setMatrixErrorMessage] = useState<string | null>(null);

  const [selectedCell, setSelectedCell] = useState<SelectedMatrixCell | null>(null);
  const [historyData, setHistoryData] = useState<HistoricalCorrelationResponse | null>(null);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [historyErrorMessage, setHistoryErrorMessage] = useState<string | null>(null);

  const selectorRef = useRef<HTMLDivElement | null>(null);

  const allAssetOptions = useMemo(() => {
    const deduped = new Map<string, AssetOption>();

    [...ASSET_UNIVERSE, ...customOptions].forEach((option) => {
      deduped.set(option.symbol, option);
    });

    return Array.from(deduped.values());
  }, [customOptions]);

  const canQuery = useMemo(
    () => baseAsset.trim().length > 0 && targetAssets.length > 0,
    [baseAsset, targetAssets],
  );

  const normalizedQuery = useMemo(() => normalizeTicker(selectorQuery), [selectorQuery]);

  const filteredOptions = useMemo(() => {
    const query = selectorQuery.trim().toLowerCase();

    const filtered = query
      ? allAssetOptions.filter((option) => {
          const haystack = `${option.symbol} ${option.label} ${option.category}`.toLowerCase();
          return haystack.includes(query);
        })
      : allAssetOptions;

    return [...filtered].sort((a, b) => {
      const categoryOrderDiff =
        CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category);
      if (categoryOrderDiff !== 0) {
        return categoryOrderDiff;
      }

      return a.symbol.localeCompare(b.symbol);
    });
  }, [allAssetOptions, selectorQuery]);

  const groupedOptions = useMemo(() => {
    const groups: Record<AssetCategory, AssetOption[]> = {
      crypto: [],
      equities: [],
      forex: [],
      commodities: [],
      custom: [],
    };

    filteredOptions.forEach((option) => {
      groups[option.category].push(option);
    });

    return groups;
  }, [filteredOptions]);

  const assetLabelMap = useMemo(() => {
    const entries = allAssetOptions.map((option) => [option.symbol, option.label] as const);
    return Object.fromEntries(entries);
  }, [allAssetOptions]);

  const displayToProviderMap = useMemo(() => {
    const entries = allAssetOptions.map((option) => [normalizeTicker(option.label), option.symbol] as const);
    return Object.fromEntries(entries);
  }, [allAssetOptions]);

  const canAddCustomTicker = useMemo(() => {
    if (!normalizedQuery) {
      return false;
    }

    const providerCandidate = toProviderTicker(normalizedQuery, displayToProviderMap);
    return !allAssetOptions.some((option) => option.symbol === providerCandidate);
  }, [allAssetOptions, displayToProviderMap, normalizedQuery]);

  useEffect(() => {
    setBaseAssetInput(getDisplayTicker(baseAsset, assetLabelMap));
  }, [assetLabelMap, baseAsset]);

  useEffect(() => {
    const normalizedBase = toProviderTicker(baseAsset, displayToProviderMap);
    if (normalizedBase !== baseAsset) {
      setBaseAsset(normalizedBase);
    }
  }, [baseAsset, displayToProviderMap]);

  useEffect(() => {
    setTargetAssets((prev) => {
      const normalized = prev.map((symbol) => toProviderTicker(symbol, displayToProviderMap));
      const deduped = Array.from(new Set(normalized));
      const unchanged = prev.length === deduped.length && prev.every((value, idx) => value === deduped[idx]);
      return unchanged ? prev : deduped;
    });
  }, [displayToProviderMap]);

  useEffect(() => {
    setTargetAssets((prev) => prev.filter((symbol) => symbol !== baseAsset));
  }, [baseAsset]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent): void {
      if (!selectorRef.current) {
        return;
      }

      if (!selectorRef.current.contains(event.target as Node)) {
        setSelectorOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    if (!canQuery) {
      setMatrixData(null);
      setIsMatrixLoading(false);
      return () => {
        isMounted = false;
      };
    }

    setIsMatrixLoading(true);
    setMatrixErrorMessage(null);

    const timeoutId = setTimeout(async () => {
      try {
        const payloadBase = toProviderTicker(baseAsset, displayToProviderMap);
        const payloadTargets = targetAssets.map((symbol) =>
          toProviderTicker(symbol, displayToProviderMap),
        );

        const response = await apiClient.relativeCorrelation({
          base_asset: payloadBase,
          target_assets: payloadTargets,
          windows: DEFAULT_WINDOWS,
        });

        if (!isMounted) {
          return;
        }

        setMatrixData(response);
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setMatrixErrorMessage(
          error instanceof Error ? error.message : "Failed to load correlation matrix.",
        );
      } finally {
        if (isMounted) {
          setIsMatrixLoading(false);
        }
      }
    }, 250);

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
    };
  }, [baseAsset, targetAssets, canQuery, displayToProviderMap]);

  useEffect(() => {
    if (!matrixData || matrixData.rows.length === 0) {
      setSelectedCell(null);
      return;
    }

    if (
      selectedCell &&
      matrixData.rows.some((row) => row.asset === selectedCell.targetAsset) &&
      matrixData.windows.includes(selectedCell.window)
    ) {
      return;
    }

    const preferredWindow = matrixData.windows.includes(90)
      ? 90
      : matrixData.windows[matrixData.windows.length - 1];

    setSelectedCell({
      targetAsset: matrixData.rows[0].asset,
      window: preferredWindow,
    });
  }, [matrixData, selectedCell]);

  useEffect(() => {
    let isMounted = true;

    if (!selectedCell) {
      setHistoryData(null);
      setHistoryErrorMessage(null);
      setIsHistoryLoading(false);
      return () => {
        isMounted = false;
      };
    }

    setIsHistoryLoading(true);
    setHistoryErrorMessage(null);

    const timeoutId = setTimeout(async () => {
      try {
        const response = await apiClient.relativeCorrelationHistory({
          base_asset: toProviderTicker(baseAsset, displayToProviderMap),
          target_asset: toProviderTicker(selectedCell.targetAsset, displayToProviderMap),
          window: selectedCell.window,
          period: "2y",
        });

        if (!isMounted) {
          return;
        }

        setHistoryData(response);
        setHistoryErrorMessage(response.error);
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setHistoryErrorMessage(
          error instanceof Error ? error.message : "Failed to load correlation history.",
        );
      } finally {
        if (isMounted) {
          setIsHistoryLoading(false);
        }
      }
    }, 120);

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
    };
  }, [baseAsset, selectedCell, displayToProviderMap]);

  function toggleTarget(symbol: string): void {
    if (symbol === baseAsset) {
      return;
    }

    setTargetAssets((prev) => {
      if (prev.includes(symbol)) {
        return prev.filter((item) => item !== symbol);
      }

      return [...prev, symbol];
    });
  }

  function addCustomTicker(rawSymbol: string): void {
    const providerSymbol = toProviderTicker(rawSymbol, displayToProviderMap);
    if (!providerSymbol || providerSymbol === baseAsset) {
      return;
    }

    const existing = allAssetOptions.find((option) => option.symbol === providerSymbol);
    if (!existing) {
      setCustomOptions((prev) => [
        ...prev,
        {
          symbol: providerSymbol,
          label: formatTickerFallback(providerSymbol),
          category: "custom",
        },
      ]);
    }

    setTargetAssets((prev) =>
      prev.includes(providerSymbol) ? prev : [...prev, providerSymbol],
    );
    setSelectorQuery("");
    setSelectorOpen(false);
  }

  function commitBaseAssetInput(rawInput: string): void {
    const providerSymbol = toProviderTicker(rawInput, displayToProviderMap);
    if (!providerSymbol) {
      setBaseAssetInput(getDisplayTicker(baseAsset, assetLabelMap));
      return;
    }

    setBaseAsset(providerSymbol);
    setBaseAssetInput(getDisplayTicker(providerSymbol, assetLabelMap));
  }

  function removeTarget(symbol: string): void {
    setTargetAssets((prev) => prev.filter((item) => item !== symbol));
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_8%_2%,#2b4a71_0%,#0f1828_35%,#05080f_100%)] p-4 text-slate-100 sm:p-6">
      <div className="mx-auto flex w-full max-w-[1450px] flex-col gap-5">
        <header className="rounded-xl border border-slate-800 bg-slate-900/75 p-4 sm:p-5">
          <p className="text-xs uppercase tracking-[0.14em] text-cyan-300/80">
            Relative Asset Analysis
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-100">
            Dynamic Correlation Matrix
          </h1>
          <p className="mt-2 max-w-4xl text-sm text-slate-300">
            Mix assets across crypto, equities, forex, and commodities to monitor current
            co-movement and spot rapid decoupling events.
          </p>
        </header>

        <section className="rounded-xl border border-slate-800 bg-slate-900/75 p-4 sm:p-5">
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-300">
            Control Panel
          </h2>

          <div className="mt-4 grid gap-4 xl:grid-cols-[340px_1fr]">
            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-slate-400">Base Asset</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {BASE_ASSET_TOGGLES.map((option) => {
                  const active = baseAsset === option.symbol;
                  return (
                    <button
                      key={option.symbol}
                      type="button"
                      onClick={() => {
                        setBaseAsset(option.symbol);
                        setBaseAssetInput(getDisplayTicker(option.symbol, assetLabelMap));
                      }}
                      className={[
                        "rounded-md border px-3 py-1.5 text-sm transition",
                        active
                          ? "border-cyan-300/70 bg-cyan-300/15 text-cyan-100"
                          : "border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-600",
                      ].join(" ")}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>

              <label
                htmlFor="base-asset"
                className="mt-3 block text-xs uppercase tracking-[0.12em] text-slate-400"
              >
                Custom Base Ticker
              </label>
              <input
                id="base-asset"
                value={baseAssetInput}
                onChange={(event) => setBaseAssetInput(normalizeTicker(event.target.value))}
                onBlur={() => commitBaseAssetInput(baseAssetInput)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    commitBaseAssetInput(baseAssetInput);
                  }
                }}
                className="mt-2 w-full rounded-md border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 outline-none ring-cyan-300/40 transition focus:ring"
                placeholder="BTC"
              />

              <p className="mt-2 text-xs text-slate-400">
                Everything vs {getDisplayTicker(baseAsset, assetLabelMap)}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-slate-400">
                Dynamic Asset Selector
              </p>

              <div ref={selectorRef} className="relative mt-2">
                <input
                  value={selectorQuery}
                  onFocus={() => setSelectorOpen(true)}
                  onChange={(event) => {
                    setSelectorQuery(event.target.value);
                    setSelectorOpen(true);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      if (canAddCustomTicker) {
                        addCustomTicker(selectorQuery);
                      }
                    }
                  }}
                  className="w-full rounded-md border border-slate-700 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 outline-none ring-cyan-300/40 transition focus:ring"
                  placeholder="Search BTC, SPY, DXY, GLD, EURUSD..."
                />

                {selectorOpen && (
                  <div className="absolute z-20 mt-2 max-h-[360px] w-full overflow-y-auto rounded-md border border-slate-700 bg-slate-950/95 p-2 shadow-[0_18px_40px_rgba(2,6,23,0.75)] backdrop-blur">
                    {canAddCustomTicker && (
                      <button
                        type="button"
                        onClick={() => addCustomTicker(selectorQuery)}
                        className="mb-2 w-full rounded-md border border-emerald-400/40 bg-emerald-400/10 px-2.5 py-2 text-left text-sm text-emerald-100 transition hover:bg-emerald-400/20"
                      >
                        Add custom ticker &quot;{normalizedQuery}&quot;
                      </button>
                    )}

                    {CATEGORY_ORDER.map((category) => {
                      const options = groupedOptions[category];
                      if (options.length === 0) {
                        return null;
                      }

                      return (
                        <div key={category} className="mb-2 last:mb-0">
                          <p className="px-1 pb-1 text-[11px] uppercase tracking-[0.12em] text-slate-500">
                            {CATEGORY_LABELS[category]}
                          </p>
                          <div className="grid gap-1 sm:grid-cols-2">
                            {options.map((option) => {
                              const selected = targetAssets.includes(option.symbol);
                              return (
                                <button
                                  key={option.symbol}
                                  type="button"
                                  onClick={() => toggleTarget(option.symbol)}
                                  className={[
                                    "flex items-center gap-2 rounded-md border px-2.5 py-2 text-left text-sm transition",
                                    selected
                                      ? "border-cyan-300/65 bg-cyan-300/12 text-cyan-100"
                                      : "border-slate-700 bg-slate-900/80 text-slate-300 hover:border-slate-600",
                                  ].join(" ")}
                                >
                                  <span
                                    className={[
                                      "inline-flex size-4 items-center justify-center rounded border text-[10px]",
                                      selected
                                        ? "border-cyan-300/80 bg-cyan-300/20"
                                        : "border-slate-600",
                                    ].join(" ")}
                                  >
                                    {selected ? "✓" : ""}
                                  </span>
                                  <span>{option.label}</span>
                                  <span className="ml-auto text-xs text-slate-400">
                                    {option.symbol}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}

                    {!canAddCustomTicker && filteredOptions.length === 0 && (
                      <p className="rounded-md border border-slate-800 bg-slate-900/80 px-3 py-2 text-sm text-slate-400">
                        No assets match your search.
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {targetAssets.map((symbol) => (
                  <button
                    key={symbol}
                    type="button"
                    onClick={() => removeTarget(symbol)}
                    className="rounded-full border border-slate-700 bg-slate-950/80 px-3 py-1 text-xs text-slate-300 transition hover:border-rose-300/70 hover:text-rose-200"
                  >
                    {getDisplayTicker(symbol, assetLabelMap)} ×
                  </button>
                ))}
                {targetAssets.length === 0 && (
                  <span className="text-xs text-slate-500">Select at least one target asset.</span>
                )}
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <span className="rounded border border-slate-700 bg-slate-950/70 px-2 py-1">15D</span>
            <span className="rounded border border-slate-700 bg-slate-950/70 px-2 py-1">30D</span>
            <span className="rounded border border-slate-700 bg-slate-950/70 px-2 py-1">90D</span>
            <span className="rounded border border-slate-700 bg-slate-950/70 px-2 py-1">120D</span>
            <span className="ml-2 text-slate-400">Color scale: red (-1) to white (0) to green (+1)</span>
            <span className="rounded border border-amber-300/70 bg-amber-300/10 px-2 py-1 text-amber-100">
              Regime shift if |15D - 90D| &gt; 0.5
            </span>
          </div>
        </section>

        {matrixErrorMessage ? (
          <section className="rounded-xl border border-rose-500/40 bg-rose-900/20 p-4 text-sm text-rose-100">
            <h2 className="text-base font-semibold">Correlation request failed</h2>
            <p className="mt-1">{matrixErrorMessage}</p>
          </section>
        ) : (
          <CorrelationMatrix
            data={matrixData}
            windows={DEFAULT_WINDOWS}
            isLoading={isMatrixLoading}
            selectedCell={selectedCell}
            onCellSelect={setSelectedCell}
            assetLabelMap={assetLabelMap}
          />
        )}

        {selectedCell && (
          <CorrelationHistoryChart
            baseAsset={baseAsset}
            targetAsset={selectedCell.targetAsset}
            window={selectedCell.window}
            points={historyData?.points ?? []}
            isLoading={isHistoryLoading}
            errorMessage={historyErrorMessage}
            assetLabelMap={assetLabelMap}
          />
        )}
      </div>
    </main>
  );
}
