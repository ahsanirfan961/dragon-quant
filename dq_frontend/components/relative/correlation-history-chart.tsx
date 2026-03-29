"use client";

import { useEffect, useRef } from "react";
import {
  ColorType,
  LineSeries,
  createChart,
  type IChartApi,
  type UTCTimestamp,
} from "lightweight-charts";

import type { HistoricalCorrelationPoint } from "@/lib/types/api";

interface CorrelationHistoryChartProps {
  baseAsset: string;
  targetAsset: string;
  window: number;
  points: HistoricalCorrelationPoint[];
  isLoading: boolean;
  errorMessage: string | null;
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

export function CorrelationHistoryChart({
  baseAsset,
  targetAsset,
  window,
  points,
  isLoading,
  errorMessage,
  assetLabelMap,
}: CorrelationHistoryChartProps) {
  const chartContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!chartContainerRef.current || points.length === 0) {
      return;
    }

    const container = chartContainerRef.current;

    const chart: IChartApi = createChart(container, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: "#05090f" },
        textColor: "#9ca3af",
      },
      grid: {
        vertLines: { color: "#17202f" },
        horzLines: { color: "#17202f" },
      },
      crosshair: {
        vertLine: { color: "#2d3f5f" },
        horzLine: { color: "#2d3f5f" },
      },
      rightPriceScale: {
        borderColor: "#243247",
      },
      timeScale: {
        borderColor: "#243247",
        rightOffset: 8,
        barSpacing: 10,
      },
    });

    const series = chart.addSeries(LineSeries, {
      color: "#f59e0b",
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: true,
      crosshairMarkerRadius: 4,
    });

    series.setData(
      points.map((point) => ({
        time: Math.floor(new Date(point.timestamp).getTime() / 1000) as UTCTimestamp,
        value: point.value,
      })),
    );

    series.createPriceLine({
      price: 0,
      color: "#6b7280",
      lineStyle: 2,
      lineWidth: 1,
      axisLabelVisible: false,
      title: "0",
    });

    const resizeObserver = new ResizeObserver(() => {
      chart.timeScale().fitContent();
    });

    resizeObserver.observe(container);
    chart.timeScale().fitContent();

    return () => {
      resizeObserver.disconnect();
      chart.remove();
    };
  }, [points]);

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/75 p-4 sm:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.12em] text-amber-300/85">
            Rolling Correlation History
          </p>
          <h3 className="mt-1 text-lg font-semibold text-slate-100">
            {getDisplayTicker(baseAsset, assetLabelMap)} vs {getDisplayTicker(targetAsset, assetLabelMap)}
          </h3>
        </div>

        <p className="rounded-md border border-slate-700 bg-slate-950/70 px-2.5 py-1 text-xs text-slate-300">
          Window: {window}D | Period: 2Y
        </p>
      </div>

      <div className="mt-4">
        {isLoading ? (
          <div className="h-[300px] animate-pulse rounded-lg border border-slate-800 bg-slate-950/80" />
        ) : errorMessage ? (
          <div className="rounded-lg border border-rose-500/50 bg-rose-900/20 p-4 text-sm text-rose-100">
            {errorMessage}
          </div>
        ) : points.length === 0 ? (
          <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-4 text-sm text-slate-400">
            No historical correlation points available for this pair/window.
          </div>
        ) : (
          <div
            ref={chartContainerRef}
            className="h-[300px] w-full overflow-hidden rounded-lg border border-slate-800"
          />
        )}
      </div>
    </section>
  );
}
