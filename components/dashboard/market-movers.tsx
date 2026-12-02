"use client";

import { useMemo, useState } from "react";
import { ArrowDownUp, ArrowUpDown, TrendingDown, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  cn,
  formatCompactNumber,
  formatINR,
  formatPercentChange,
} from "@/lib/utils";
import type { DataFreshness, MarketMover } from "@/types/market";

type SortKey = "symbol" | "price" | "changePercent" | "volume";
type SortDir = "asc" | "desc";

interface MoversTableProps {
  title: string;
  variant: "gainers" | "losers";
  rows: MarketMover[];
  supported: boolean;
  unsupportedReason?: string;
  freshness: DataFreshness;
  onSelectSymbol?: (symbol: string) => void;
}

function MoversTable({
  title,
  variant,
  rows,
  supported,
  unsupportedReason,
  freshness,
  onSelectSymbol,
}: MoversTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("changePercent");
  const [sortDir, setSortDir] = useState<SortDir>(
    variant === "gainers" ? "desc" : "asc"
  );

  const sortedRows = useMemo(() => {
    const copy = [...rows];
    copy.sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortDir === "asc"
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      return sortDir === "asc"
        ? Number(aVal) - Number(bVal)
        : Number(bVal) - Number(aVal);
    });
    return copy;
  }, [rows, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const renderSortHeader = (label: string, key: SortKey, alignRight = true) => (
    <th
      className={cn(
        "pb-2.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground",
        alignRight ? "text-right" : "text-left"
      )}
    >
      <button
        type="button"
        onClick={() => toggleSort(key)}
        className={cn(
          "inline-flex items-center gap-1 transition-colors hover:text-foreground",
          sortKey === key && "text-primary"
        )}
      >
        <span>{label}</span>
        {sortKey === key ? (
          <ArrowDownUp className="h-3 w-3" />
        ) : (
          <ArrowUpDown className="h-3 w-3 opacity-40" />
        )}
      </button>
    </th>
  );

  return (
    <Card className="border-border bg-card">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div className="flex items-center gap-2">
          {variant === "gainers" ? (
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          ) : (
            <TrendingDown className="h-4 w-4 text-red-400" />
          )}
          <CardTitle className="text-base font-semibold">{title}</CardTitle>
        </div>
        <Badge variant="outline" className="text-[10px] uppercase text-muted-foreground">
          {freshness === "demo" ? "DEMO DATA" : freshness}
        </Badge>
      </CardHeader>
      <CardContent>
        {!supported ? (
          <div className="py-8 text-center text-xs text-muted-foreground">
            {unsupportedReason ??
              "Top gainers/losers feed is not supported by the active provider."}
          </div>
        ) : sortedRows.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            No market movers available.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {renderSortHeader("Stock", "symbol", false)}
                  {renderSortHeader("Price", "price")}
                  {renderSortHeader("Change", "changePercent")}
                  {renderSortHeader("Volume", "volume")}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {sortedRows.map((row) => {
                  const isPositive = row.changePercent >= 0;
                  return (
                    <tr
                      key={row.symbol}
                      onClick={() => onSelectSymbol?.(row.symbol)}
                      className="cursor-pointer transition-colors hover:bg-accent/40"
                    >
                      <td className="py-2.5 pr-3">
                        <div className="font-semibold text-foreground">
                          {row.symbol}
                        </div>
                        <div className="max-w-[160px] truncate text-xs text-muted-foreground">
                          {row.name}
                        </div>
                      </td>
                      <td className="py-2.5 text-right font-mono text-xs sm:text-sm">
                        {formatINR(row.price)}
                      </td>
                      <td
                        className={cn(
                          "py-2.5 text-right font-mono text-xs font-medium sm:text-sm",
                          isPositive ? "text-emerald-400" : "text-red-400"
                        )}
                      >
                        {formatPercentChange(row.changePercent)}
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono text-xs text-muted-foreground">
                        {formatCompactNumber(row.volume)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface MarketMoversProps {
  gainers: MarketMover[];
  losers: MarketMover[];
  supported?: boolean;
  unsupportedReason?: string;
  freshness?: DataFreshness;
  onSelectSymbol?: (symbol: string) => void;
}

export function MarketMovers({
  gainers,
  losers,
  supported = true,
  unsupportedReason,
  freshness = "demo",
  onSelectSymbol,
}: MarketMoversProps) {
  return (
    <section aria-label="Market Movers" className="grid gap-4 lg:grid-cols-2">
      <MoversTable
        title="Top Gainers"
        variant="gainers"
        rows={gainers}
        supported={supported}
        unsupportedReason={unsupportedReason}
        freshness={freshness}
        onSelectSymbol={onSelectSymbol}
      />
      <MoversTable
        title="Top Losers"
        variant="losers"
        rows={losers}
        supported={supported}
        unsupportedReason={unsupportedReason}
        freshness={freshness}
        onSelectSymbol={onSelectSymbol}
      />
    </section>
  );
}
