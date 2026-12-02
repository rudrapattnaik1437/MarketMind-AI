"use client";

import { useEffect, useState } from "react";
import { AlertCircle, BarChart2, CandlestickChart, LineChart } from "lucide-react";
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
import { DEMO_STOCK_CATALOG } from "@/lib/market-data/demo-data";
import { cn, formatINR, formatPercentChange } from "@/lib/utils";
import type {
  ChartTimeframe,
  ChartType,
  DataFreshness,
  HistoricalSeriesResult,
  StockQuote,
} from "@/types/market";

const TIMEFRAMES: ChartTimeframe[] = ["1D", "1W", "1M", "3M", "6M", "1Y"];

const QUICK_SYMBOLS = DEMO_STOCK_CATALOG.slice(0, 6).map((s) => s.symbol);

interface MarketChartSectionProps {
  selectedSymbol: string;
  onSelectSymbol: (symbol: string) => void;
}

function getFreshnessLabel(freshness: DataFreshness): string {
  switch (freshness) {
    case "realtime":
      return "REAL-TIME";
    case "delayed":
      return "DELAYED";
    case "historical":
      return "HISTORICAL";
    case "demo":
      return "DEMO DATA";
  }
}

export function MarketChartSection({
  selectedSymbol,
  onSelectSymbol,
}: MarketChartSectionProps) {
  const [timeframe, setTimeframe] = useState<ChartTimeframe>("1M");
  const [chartType, setChartType] = useState<ChartType>("candlestick");
  const [showVolume, setShowVolume] = useState(true);

  const [quote, setQuote] = useState<StockQuote | null>(null);
  const [history, setHistory] = useState<HistoricalSeriesResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadChartData() {
      setIsLoading(true);
      setError(null);

      try {
        const [quoteRes, historyRes] = await Promise.all([
          fetch(
            `/api/market/quote?symbol=${encodeURIComponent(selectedSymbol)}&exchange=NSE`,
            { signal: controller.signal }
          ),
          fetch(
            `/api/market/history?symbol=${encodeURIComponent(selectedSymbol)}&exchange=NSE&timeframe=${timeframe}`,
            { signal: controller.signal }
          ),
        ]);

        const quoteJson = await quoteRes.json();
        const historyJson = await historyRes.json();

        if (!quoteRes.ok) {
          throw new Error(
            quoteJson.error ?? `Failed to load quote (${quoteRes.status})`
          );
        }
        if (!historyRes.ok) {
          throw new Error(
            historyJson.error ?? `Failed to load history (${historyRes.status})`
          );
        }

        setQuote(quoteJson.data as StockQuote);
        setHistory(historyJson.data as HistoricalSeriesResult);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setError(
          err instanceof Error ? err.message : "Failed to load market chart."
        );
        setHistory(null);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadChartData();
    return () => controller.abort();
  }, [selectedSymbol, timeframe]);

  const isPositive = (quote?.changePercent ?? 0) >= 0;
  const freshness: DataFreshness = history?.freshness ?? quote?.freshness ?? "demo";

  return (
    <Card className="border-border bg-card">
      <CardHeader className="space-y-4 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-lg font-bold tracking-tight">
                {selectedSymbol}
              </CardTitle>
              <Badge variant="secondary" className="font-mono text-[10px]">
                {quote?.exchange ?? "NSE"}
              </Badge>
              <Badge
                variant="outline"
                className={cn(
                  "text-[10px]",
                  freshness === "demo"
                    ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
                    : freshness === "realtime"
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                      : "border-blue-500/40 bg-blue-500/10 text-blue-300"
                )}
              >
                {getFreshnessLabel(freshness)}
              </Badge>
            </div>
            <CardDescription className="mt-0.5 text-xs">
              {quote
                ? `${quote.name}${quote.sector ? ` · ${quote.sector}` : ""}`
                : "Fetching symbol details..."}
            </CardDescription>
          </div>

          <div className="text-right font-mono">
            <div className="text-xl font-bold">
              {quote ? formatINR(quote.lastPrice) : "--"}
            </div>
            {quote && (
              <div
                className={cn(
                  "text-xs font-medium",
                  isPositive ? "text-emerald-400" : "text-red-400"
                )}
              >
                {quote.change > 0 ? "+" : ""}
                {quote.change.toFixed(2)} (
                {formatPercentChange(quote.changePercent)})
              </div>
            )}
          </div>
        </div>

        {/* Symbol quick switcher + Chart controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {QUICK_SYMBOLS.map((sym) => (
              <Button
                key={sym}
                type="button"
                size="xs"
                variant={sym === selectedSymbol ? "default" : "ghost"}
                onClick={() => onSelectSymbol(sym)}
                className="font-mono text-[11px]"
              >
                {sym}
              </Button>
            ))}
          </div>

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
        {error ? (
          <div className="flex h-[380px] flex-col items-center justify-center gap-2 rounded-md border border-red-500/30 bg-red-500/5 p-6 text-center">
            <AlertCircle className="h-6 w-6 text-red-400" />
            <p className="text-sm font-medium text-red-300">
              Unable to load market chart
            </p>
            <p className="max-w-md text-xs text-muted-foreground">{error}</p>
          </div>
        ) : (
          <PriceChart
            candles={history?.candles ?? []}
            chartType={chartType}
            showVolume={showVolume}
            isLoading={isLoading}
            height={380}
          />
        )}
      </CardContent>
    </Card>
  );
}
