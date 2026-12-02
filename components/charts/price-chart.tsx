"use client";

import { useEffect, useRef } from "react";
import {
  CandlestickSeries,
  ColorType,
  HistogramSeries,
  LineSeries,
  createChart,
  type CandlestickData,
  type HistogramData,
  type LineData,
  type Time,
} from "lightweight-charts";
import { Skeleton } from "@/components/ui/skeleton";
import type { ChartType, OHLCVCandle } from "@/types/market";

interface PriceChartProps {
  candles: OHLCVCandle[];
  chartType?: ChartType;
  showVolume?: boolean;
  isLoading?: boolean;
  height?: number;
  emptyMessage?: string;
}

export function PriceChart({
  candles,
  chartType = "candlestick",
  showVolume = true,
  isLoading = false,
  height = 380,
  emptyMessage = "No market data available for this selection.",
}: PriceChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || isLoading || candles.length === 0) {
      return;
    }

    const chart = createChart(container, {
      height,
      width: container.clientWidth,
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "#94a3b8",
      },
      grid: {
        vertLines: { color: "rgba(148, 163, 184, 0.08)" },
        horzLines: { color: "rgba(148, 163, 184, 0.08)" },
      },
      crosshair: {
        vertLine: { color: "rgba(59, 130, 246, 0.45)" },
        horzLine: { color: "rgba(59, 130, 246, 0.45)" },
      },
      rightPriceScale: {
        borderColor: "rgba(148, 163, 184, 0.16)",
      },
      timeScale: {
        borderColor: "rgba(148, 163, 184, 0.16)",
        timeVisible: true,
      },
    });

    if (chartType === "candlestick") {
      const candleSeries = chart.addSeries(CandlestickSeries, {
        upColor: "#10b981",
        downColor: "#ef4444",
        borderVisible: false,
        wickUpColor: "#10b981",
        wickDownColor: "#ef4444",
      });

      const formatted: CandlestickData<Time>[] = candles.map((c) => ({
        time: c.time as Time,
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close,
      }));
      candleSeries.setData(formatted);
    } else {
      const lineSeries = chart.addSeries(LineSeries, {
        color: "#3b82f6",
        lineWidth: 2,
      });

      const formatted: LineData<Time>[] = candles.map((c) => ({
        time: c.time as Time,
        value: c.close,
      }));
      lineSeries.setData(formatted);
    }

    if (showVolume) {
      const volumeSeries = chart.addSeries(HistogramSeries, {
        priceFormat: { type: "volume" },
        priceScaleId: "",
      });

      volumeSeries.priceScale().applyOptions({
        scaleMargins: { top: 0.8, bottom: 0 },
      });

      const volumeData: HistogramData<Time>[] = candles
        .filter((c) => typeof c.volume === "number")
        .map((c) => ({
          time: c.time as Time,
          value: c.volume ?? 0,
          color:
            c.close >= c.open
              ? "rgba(16, 185, 129, 0.35)"
              : "rgba(239, 68, 68, 0.35)",
        }));

      volumeSeries.setData(volumeData);
    }

    chart.timeScale().fitContent();

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        chart.applyOptions({ width: entry.contentRect.width });
      }
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
    };
  }, [candles, chartType, showVolume, isLoading, height]);

  if (isLoading) {
    return (
      <div style={{ height }} className="flex flex-col justify-between gap-3">
        <Skeleton className="h-full w-full rounded-md bg-muted/60" />
      </div>
    );
  }

  if (candles.length === 0) {
    return (
      <div
        style={{ height }}
        className="flex items-center justify-center rounded-md border border-dashed border-border bg-muted/20 p-6 text-center text-sm text-muted-foreground"
      >
        {emptyMessage}
      </div>
    );
  }

  return <div ref={containerRef} className="w-full" />;
}
