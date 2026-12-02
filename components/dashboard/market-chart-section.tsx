"use client";

import { useMemo, useState } from "react";
import { BarChart2, CandlestickChart, LineChart } from "lucide-react";
import { PriceChart } from "@/components/charts/price-chart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DEMO_STOCK_CATALOG,
  getDemoCandles,
} from "@/lib/market-data/demo-data";
import { cn, formatINR, formatPercentChange } from "@/lib/utils";
import type { ChartTimeframe, ChartType } from "@/types/market";

const TIMEFRAMES: ChartTimeframe[] = ["1D", "1W", "1M", "3M", "6M", "1Y"];

interface MarketChartSectionProps {
  selectedSymbol: string;
  onSelectSymbol: (symbol: string) => void;
}

export function MarketChartSection({
  selectedSymbol,
  onSelectSymbol,
}: MarketChartSectionProps) {
  const [timeframe, setTimeframe] = useState<ChartTimeframe>("1M");
  const [chartType, setChartType] = useState<ChartType>("candlestick");
  const [showVolume, setShowVolume] = useState(true);

  const activeStock = useMemo(
    () =>
      DEMO_STOCK_CATALOG.find((s) => s.symbol === selectedSymbol) ??
      DEMO_STOCK_CATALOG[0],
    [selectedSymbol]
  );

  const candles = useMemo(
    () => getDemoCandles(activeStock.symbol, timeframe),
    [activeStock.symbol, timeframe]
  );

  const isPositive = activeStock.changePercent >= 0;

  return (
    <Card className="border-border bg-card">
      <CardHeader className="space-y-4 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-lg font-bold tracking-tight">
                {activeStock.symbol}
              </CardTitle>
              <Badge variant="secondary" className="font-mono text-[10px]">
                {activeStock.exchange}
              </Badge>
              <Badge
                variant="outline"
                className="border-amber-500/40 bg-amber-500/10 text-[10px] text-amber-300"
              >
                DEMO DATA
              </Badge>
            </div>
            <CardDescription className="mt-0.5 text-xs">
              {activeStock.name} · {activeStock.sector}
            </CardDescription>
          </div>

          <div className="text-right font-mono">
            <div className="text-xl font-bold">
              {formatINR(activeStock.lastPrice)}
            </div>
            <div
              className={cn(
                "text-xs font-medium",
                isPositive ? "text-emerald-400" : "text-red-400"
              )}
            >
              {activeStock.change > 0 ? "+" : ""}
              {activeStock.change.toFixed(2)} (
              {formatPercentChange(activeStock.changePercent)})
            </div>
          </div>
        </div>

        {/* Symbol quick switcher + Chart controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
          {/* Quick stock selector */}
          <div className="flex flex-wrap items-center gap-1.5">
            {DEMO_STOCK_CATALOG.slice(0, 6).map((stock) => (
              <Button
                key={stock.symbol}
                type="button"
                size="xs"
                variant={
                  stock.symbol === activeStock.symbol ? "default" : "ghost"
                }
                onClick={() => onSelectSymbol(stock.symbol)}
                className="font-mono text-[11px]"
              >
                {stock.symbol}
              </Button>
            ))}
          </div>

          {/* Timeframe & chart type controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-md border border-border bg-background/60 p-0.5">
              {TIMEFRAMES.map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={cn(
                    "rounded-sm px-2 py-1 font-mono text-[11px] font-medium transition-colors",
                    timeframe === tf
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tf}
                </button>
              ))}
            </div>

            <div className="flex items-center rounded-md border border-border bg-background/60 p-0.5">
              <button
                type="button"
                onClick={() => setChartType("candlestick")}
                aria-label="Candlestick chart"
                className={cn(
                  "flex items-center gap-1 rounded-sm px-2 py-1 text-[11px] font-medium transition-colors",
                  chartType === "candlestick"
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <CandlestickChart className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Candles</span>
              </button>
              <button
                type="button"
                onClick={() => setChartType("line")}
                aria-label="Line chart"
                className={cn(
                  "flex items-center gap-1 rounded-sm px-2 py-1 text-[11px] font-medium transition-colors",
                  chartType === "line"
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <LineChart className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Line</span>
              </button>
            </div>

            <Button
              type="button"
              size="xs"
              variant={showVolume ? "secondary" : "outline"}
              onClick={() => setShowVolume((prev) => !prev)}
              className="gap-1 text-[11px]"
            >
              <BarChart2 className="h-3.5 w-3.5" />
              <span>Vol</span>
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <PriceChart
          candles={candles}
          chartType={chartType}
          showVolume={showVolume}
          height={380}
        />
      </CardContent>
    </Card>
  );
}
