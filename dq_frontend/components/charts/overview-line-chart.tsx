"use client";

import { useEffect, useRef } from "react";
import {
  ColorType,
  LineSeries,
  createChart,
  type IChartApi,
  type UTCTimestamp,
} from "lightweight-charts";

import type { SeriesPoint } from "@/lib/types/api";

interface OverviewLineChartProps {
  points: SeriesPoint[];
}

export function OverviewLineChart({ points }: OverviewLineChartProps) {
  const chartContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!chartContainerRef.current) {
      return;
    }

    const container = chartContainerRef.current;

    const chart: IChartApi = createChart(container, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: "#0b1323" },
        textColor: "#93a3bd",
      },
      grid: {
        vertLines: { color: "#1f2a3e" },
        horzLines: { color: "#1f2a3e" },
      },
      crosshair: {
        vertLine: { color: "#334564" },
        horzLine: { color: "#334564" },
      },
      rightPriceScale: {
        borderColor: "#2a3a57",
      },
      timeScale: {
        borderColor: "#2a3a57",
        fixLeftEdge: true,
        fixRightEdge: true,
      },
    });

    const series = chart.addSeries(LineSeries, {
      color: "#5eead4",
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: false,
      crosshairMarkerRadius: 4,
    });

    series.setData(
      points.map((point) => ({
        time: Math.floor(new Date(point.timestamp).getTime() / 1000) as UTCTimestamp,
        value: point.value,
      })),
    );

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
    <div
      ref={chartContainerRef}
      className="h-[280px] w-full overflow-hidden rounded-lg border border-slate-800"
    />
  );
}
