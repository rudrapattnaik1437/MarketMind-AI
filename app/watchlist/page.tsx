import { WatchlistTable } from "@/components/dashboard/watchlist-table";
import { DEMO_WATCHLIST } from "@/lib/market-data/demo-data";

export default function WatchlistPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Watchlist</h1>
        <p className="text-sm text-muted-foreground">
          Monitor selected NSE &amp; BSE stocks and intraday price movements
        </p>
      </div>
      <WatchlistTable initialItems={DEMO_WATCHLIST} />
    </div>
  );
}
