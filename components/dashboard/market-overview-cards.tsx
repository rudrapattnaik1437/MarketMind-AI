import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn, formatPercentChange } from "@/lib/utils";
import type { IndexSummary } from "@/types/market";

interface MarketOverviewCardsProps {
  indices: IndexSummary[];
}

export function MarketOverviewCards({ indices }: MarketOverviewCardsProps) {
  return (
    <section aria-labelledby="market-overview-heading" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1
            id="market-overview-heading"
            className="text-xl font-bold tracking-tight sm:text-2xl"
          >
            Market Overview
          </h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Benchmark Indian equity indices (NSE &amp; BSE)
          </p>
        </div>
        <Badge
          variant="outline"
          className="border-amber-500/40 bg-amber-500/10 text-[11px] font-medium text-amber-300"
        >
          DEMO DATA · Sample values, not live prices
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {indices.map((index) => {
          const isPositive = index.changePercent >= 0;
          const formattedValue = new Intl.NumberFormat("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          }).format(index.value);

          return (
            <Card
              key={index.symbol}
              className="border-border bg-card transition-colors hover:border-primary/40"
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-semibold tracking-wide text-foreground">
                  {index.name}
                </CardTitle>
                <Badge
                  variant="secondary"
                  className="font-mono text-[10px] text-muted-foreground"
                >
                  {index.exchange}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-1.5">
                <div className="font-mono text-2xl font-bold tracking-tight">
                  {formattedValue}
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 font-mono font-medium",
                      isPositive ? "text-emerald-400" : "text-red-400"
                    )}
                  >
                    {isPositive ? (
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    ) : (
                      <ArrowDownRight className="h-3.5 w-3.5" />
                    )}
                    {index.change > 0 ? "+" : ""}
                    {index.change.toFixed(2)} (
                    {formatPercentChange(index.changePercent)})
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    Demo
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
