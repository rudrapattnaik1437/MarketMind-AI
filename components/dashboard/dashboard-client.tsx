"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { AIInsightsCard } from "@/components/dashboard/ai-insights-card";
import { MarketChartSection } from "@/components/dashboard/market-chart-section";
import { MarketMovers } from "@/components/dashboard/market-movers";
import { MarketOverviewCards } from "@/components/dashboard/market-overview-cards";
import { WatchlistTable } from "@/components/dashboard/watchlist-table";
import {
  DEMO_AI_INSIGHTS,
  DEMO_INDICES,
  DEMO_TOP_GAINERS,
  DEMO_TOP_LOSERS,
  DEMO_WATCHLIST,
} from "@/lib/market-data/demo-data";

export function DashboardClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedSymbol = (searchParams.get("symbol") ?? "RELIANCE").toUpperCase();

  const handleSelectSymbol = (symbol: string) => {
    router.replace(`/dashboard?symbol=${encodeURIComponent(symbol)}`, {
      scroll: false,
    });
  };

  return (
    <div className="space-y-6">
      {/* SECTION 1: MARKET OVERVIEW */}
      <MarketOverviewCards indices={DEMO_INDICES} />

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
        gainers={DEMO_TOP_GAINERS}
        losers={DEMO_TOP_LOSERS}
        onSelectSymbol={handleSelectSymbol}
      />

      {/* SECTION 4: WATCHLIST */}
      <WatchlistTable
        initialItems={DEMO_WATCHLIST}
        onSelectSymbol={handleSelectSymbol}
      />
    </div>
  );
}
