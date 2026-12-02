"use client";

import { useMemo, useState } from "react";
import { ArrowDownUp, ArrowUpDown, Bookmark, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DEMO_STOCK_CATALOG } from "@/lib/market-data/demo-data";
import {
  cn,
  formatCompactNumber,
  formatINR,
  formatPercentChange,
} from "@/lib/utils";
import type { WatchlistItem } from "@/types/market";

type SortKey = "symbol" | "price" | "changePercent" | "volume";
type SortDir = "asc" | "desc";

interface WatchlistTableProps {
  initialItems: WatchlistItem[];
  onSelectSymbol?: (symbol: string) => void;
}

export function WatchlistTable({
  initialItems,
  onSelectSymbol,
}: WatchlistTableProps) {
  const [items, setItems] = useState<WatchlistItem[]>(initialItems);
  const [sortKey, setSortKey] = useState<SortKey>("symbol");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const sortedItems = useMemo(() => {
    const copy = [...items];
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
  }, [items, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const handleRemove = (symbol: string) => {
    setItems((prev) => prev.filter((item) => item.symbol !== symbol));
  };

  const handleRestoreDefaults = () => {
    setItems(initialItems);
  };

  const availableToAdd = useMemo(
    () =>
      DEMO_STOCK_CATALOG.filter(
        (s) => !items.some((item) => item.symbol === s.symbol)
      ),
    [items]
  );

  const handleAddNext = () => {
    const next = availableToAdd[0];
    if (!next) return;
    setItems((prev) => [
      ...prev,
      {
        symbol: next.symbol,
        name: next.name,
        exchange: next.exchange,
        price: next.lastPrice,
        change: next.change,
        changePercent: next.changePercent,
        volume: next.volume,
        sector: next.sector ?? "Equities",
      },
    ]);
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
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-2">
          <Bookmark className="h-4 w-4 text-primary" />
          <CardTitle className="text-base font-semibold">Watchlist</CardTitle>
          <Badge variant="outline" className="text-[10px] text-muted-foreground">
            DEMO DATA
          </Badge>
        </div>

        {availableToAdd.length > 0 && (
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={handleAddNext}
            className="gap-1 text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add {availableToAdd[0].symbol}</span>
          </Button>
        )}
      </CardHeader>

      <CardContent>
        {sortedItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-md border border-dashed border-border py-10 text-center">
            <p className="text-sm text-muted-foreground">
              Your watchlist is empty.
            </p>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={handleRestoreDefaults}
            >
              Load Sample NSE Watchlist
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {renderSortHeader("Symbol", "symbol", false)}
                  <th className="hidden pb-2.5 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground sm:table-cell">
                    Sector
                  </th>
                  {renderSortHeader("Price", "price")}
                  {renderSortHeader("Change %", "changePercent")}
                  {renderSortHeader("Volume", "volume")}
                  <th className="pb-2.5 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {sortedItems.map((item) => {
                  const isPositive = item.changePercent >= 0;
                  return (
                    <tr
                      key={item.symbol}
                      onClick={() => onSelectSymbol?.(item.symbol)}
                      className="cursor-pointer transition-colors hover:bg-accent/40"
                    >
                      <td className="py-2.5 pr-3">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">
                            {item.symbol}
                          </span>
                          <Badge
                            variant="secondary"
                            className="px-1 py-0 font-mono text-[9px]"
                          >
                            {item.exchange}
                          </Badge>
                        </div>
                        <div className="max-w-[180px] truncate text-xs text-muted-foreground">
                          {item.name}
                        </div>
                      </td>
                      <td className="hidden py-2.5 text-xs text-muted-foreground sm:table-cell">
                        {item.sector}
                      </td>
                      <td className="py-2.5 text-right font-mono text-xs sm:text-sm">
                        {formatINR(item.price)}
                      </td>
                      <td
                        className={cn(
                          "py-2.5 text-right font-mono text-xs font-medium sm:text-sm",
                          isPositive ? "text-emerald-400" : "text-red-400"
                        )}
                      >
                        {formatPercentChange(item.changePercent)}
                      </td>
                      <td className="py-2.5 text-right font-mono text-xs text-muted-foreground">
                        {formatCompactNumber(item.volume)}
                      </td>
                      <td
                        className="py-2.5 pl-2 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => handleRemove(item.symbol)}
                          aria-label={`Remove ${item.symbol} from watchlist`}
                          className="text-muted-foreground hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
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
