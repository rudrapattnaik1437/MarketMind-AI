"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { AIInsightsCard } from "@/components/dashboard/ai-insights-card";
import { MarketChartSection } from "@/components/dashboard/market-chart-section";
import { MarketMovers } from "@/components/dashboard/market-movers";
import { MarketOverviewCards } from "@/components/dashboard/market-overview-cards";
import { WatchlistTable } from "@/components/dashboard/watchlist-table";
import { DEMO_AI_INSIGHTS } from "@/lib/market-data/demo-data";
import type { MarketOverviewPayload } from "@/types/market";

export function DashboardClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedSymbol = (searchParams.get("symbol") ?? "RELIANCE").toUpperCase();

  const [overview, setOverview] = useState<MarketOverviewPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadOverview() {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/market/overview", {
          signal: controller.signal,
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error ?? `Failed to load market overview (${res.status})`);
        }
        setOverview(json as MarketOverviewPayload);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to fetch market overview."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadOverview();
    return () => controller.abort();
  }, []);

  const handleSelectSymbol = (symbol: string) => {
    router.replace(`/dashboard?symbol=${encodeURIComponent(symbol)}`, {
      scroll: false,
    });
  };

  return (
    <div className="space-y-6">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <div>
            <div className="font-semibold">Market Data Provider Error</div>
            <p className="mt-0.5 text-xs text-red-200/80">{error}</p>
          </div>
        </div>
      )}

      {/* SECTION 1: MARKET OVERVIEW */}
      <MarketOverviewCards
        indices={overview?.indices ?? []}
        dataMode={overview?.dataMode ?? "demo"}
        marketSession={overview?.marketSession}
        updatedAt={overview?.updatedAt}
        isLoading={isLoading}
      />

      {/* SECTION 3: MARKET CHART + SECTION 5: AI MARKET INSIGHTS */}
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <MarketChartSection
            selectedSymbol={selectedSymbol}
            onSelectSymbol={handleSelectSymbol}
          />
        </div>
        <AIInsightsCard
          insights={DEMO_AI_INSIGHTS}
          onSelectSymbol={handleSelectSymbol}
        />
      </div>

      {/* SECTION 2: MARKET MOVERS */}
      <MarketMovers
        gainers={overview?.movers.gainers ?? []}
        losers={overview?.movers.losers ?? []}
        supported={overview?.movers.supported ?? true}
        unsupportedReason={overview?.movers.reason}
        freshness={overview?.movers.freshness ?? "demo"}
        onSelectSymbol={handleSelectSymbol}
      />

      {/* SECTION 4: WATCHLIST */}
      {overview && (
        <WatchlistTable
          initialItems={overview.watchlist}
          onSelectSymbol={handleSelectSymbol}
        />
      )}
    </div>
  );
}
