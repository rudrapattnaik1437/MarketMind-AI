import { ArrowDownRight, ArrowUpRight, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatPercentChange } from "@/lib/utils";
import type {
  DataFreshness,
  DataMode,
  IndexSummary,
  MarketSessionInfo,
} from "@/types/market";

interface MarketOverviewCardsProps {
  indices: IndexSummary[];
  dataMode: DataMode;
  marketSession?: MarketSessionInfo;
  updatedAt?: string;
  isLoading?: boolean;
}

const FRESHNESS_BADGE: Record<
  DataFreshness,
  { label: string; className: string }
> = {
  realtime: {
    label: "REAL-TIME",
    className: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  },
  delayed: {
    label: "DELAYED",
    className: "border-blue-500/40 bg-blue-500/10 text-blue-300",
  },
  historical: {
    label: "HISTORICAL",
    className: "border-slate-500/40 bg-slate-500/10 text-slate-300",
  },
  demo: {
    label: "DEMO DATA · Sample values, not live prices",
    className: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  },
};

function formatISTTime(iso?: string): string {
  if (!iso) return "--";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "--";
  return `${new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(d)} IST`;
}

export function MarketOverviewCards({
  indices,
  dataMode,
  marketSession,
  updatedAt,
  isLoading = false,
}: MarketOverviewCardsProps) {
  const modeBadge =
    dataMode === "demo" ? FRESHNESS_BADGE.demo : FRESHNESS_BADGE.realtime;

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
          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>Benchmark Indian equity indices (NSE &amp; BSE)</span>
            {marketSession && (
              <>
                <span>·</span>
                <span className="font-medium text-foreground/80">
                  {marketSession.label}
                </span>
              </>
            )}
            {updatedAt && (
              <>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  Updated {formatISTTime(updatedAt)}
                </span>
              </>
            )}
          </div>
        </div>

        <Badge
          variant="outline"
          className={cn("text-[11px] font-medium", modeBadge.className)}
        >
          {modeBadge.label}
        </Badge>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 w-full rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {indices.map((index) => {
            const hasValue =
              index.value !== null &&
              index.change !== null &&
              index.changePercent !== null;
            const isPositive = (index.changePercent ?? 0) >= 0;
            const badgeStyle = FRESHNESS_BADGE[index.freshness];

            const formattedValue = hasValue
              ? new Intl.NumberFormat("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                }).format(index.value as number)
              : "Unavailable";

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
                  <div
                    className={cn(
                      "font-mono text-2xl font-bold tracking-tight",
                      !hasValue && "text-base text-muted-foreground"
                    )}
                  >
                    {formattedValue}
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    {hasValue ? (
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
                        {(index.change as number) > 0 ? "+" : ""}
                        {(index.change as number).toFixed(2)} (
                        {formatPercentChange(index.changePercent as number)})
                      </span>
                    ) : (
                      <span
                        className="truncate text-[11px] text-muted-foreground"
                        title={index.unavailableReason}
                      >
                        {index.unavailableReason ?? "Feed unavailable"}
                      </span>
                    )}
                    <Badge
                      variant="outline"
                      className={cn(
                        "px-1.5 py-0 text-[9px] uppercase",
                        badgeStyle.className
                      )}
                    >
                      {index.freshness}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
