import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { TTLCache } from "../cache";
import { getIndianMarketSession } from "../market-hours";
import { MarketDataError } from "../provider";
import { DemoMarketDataProvider } from "../providers/demo-provider";
import { TwelveDataProvider } from "../providers/twelvedata-provider";
import { SlidingWindowRateLimiter } from "../rate-limiter";
import { MarketDataService } from "../service";

describe("MarketDataService & Providers", () => {
  it("DemoMarketDataProvider returns clearly labeled demo data and 404 for unknown symbols", async () => {
    const service = new MarketDataService({
      provider: new DemoMarketDataProvider(),
    });

    const quote = await service.getQuote("RELIANCE", "NSE");
    assert.equal(quote.symbol, "RELIANCE");
    assert.equal(quote.freshness, "demo");
    assert.equal(quote.isDemo, true);

    await assert.rejects(
      () => service.getQuote("NONEXISTENT_XYZ", "NSE"),
      (err: unknown) =>
        err instanceof MarketDataError && err.code === "NOT_FOUND"
    );
  });

  it("TwelveDataProvider parses NSE quote and ascending OHLCV history using mock fetch", async () => {
    const mockFetch: typeof fetch = async (input) => {
      const url = String(input);
      if (url.includes("/quote")) {
        return new Response(
          JSON.stringify({
            symbol: "RELIANCE",
            name: "Reliance Industries Ltd.",
            exchange: "NSE",
            open: "1300.00",
            high: "1325.00",
            low: "1295.00",
            close: "1318.50",
            previous_close: "1298.00",
            change: "20.50",
            percent_change: "1.58",
            volume: "12500000",
            is_market_open: true,
          }),
          { status: 200 }
        );
      }

      if (url.includes("/time_series")) {
        return new Response(
          JSON.stringify({
            values: [
              {
                datetime: "2026-12-02",
                open: "1300",
                high: "1320",
                low: "1295",
                close: "1318",
                volume: "900000",
              },
              {
                datetime: "2026-12-01",
                open: "1285",
                high: "1305",
                low: "1280",
                close: "1300",
                volume: "850000",
              },
            ],
          }),
          { status: 200 }
        );
      }

      return new Response(JSON.stringify({ status: "error", code: 404 }), {
        status: 404,
      });
    };

    const provider = new TwelveDataProvider("test-key", mockFetch);
    const service = new MarketDataService({ provider });

    const quote = await service.getQuote("RELIANCE", "NSE");
    assert.equal(quote.lastPrice, 1318.5);
    assert.equal(quote.freshness, "realtime");
    assert.equal(quote.isDemo, false);
    assert.equal(quote.volume, 12500000);

    const history = await service.getHistoricalCandles("RELIANCE", "NSE", "1M");
    assert.equal(history.candles.length, 2);
    // Ascending order for TradingView Lightweight Charts
    assert.equal(history.candles[0].time, "2026-12-01");
    assert.equal(history.candles[1].time, "2026-12-02");
    assert.equal(history.freshness, "historical");
  });

  it("Never silently substitutes demo data when live provider fails", async () => {
    const failingFetch: typeof fetch = async () =>
      new Response(
        JSON.stringify({
          status: "error",
          code: 403,
          message: "NSE exchange requires Grow or Pro plan",
        }),
        { status: 403 }
      );

    const provider = new TwelveDataProvider("test-key", failingFetch);
    const service = new MarketDataService({ provider });

    await assert.rejects(
      () => service.getQuote("RELIANCE", "NSE"),
      (err: unknown) =>
        err instanceof MarketDataError &&
        err.code === "UNSUPPORTED_MARKET" &&
        err.status === 403
    );
  });

  it("TTLCache stores and expires entries", async () => {
    const cache = new TTLCache(10);
    cache.set("k1", { v: 42 }, 50);
    assert.deepEqual(cache.get("k1"), { v: 42 });

    await new Promise((r) => setTimeout(r, 60));
    assert.equal(cache.get("k1"), null);
  });

  it("SlidingWindowRateLimiter enforces request limits", () => {
    const limiter = new SlidingWindowRateLimiter(2, 10_000);
    assert.equal(limiter.check("ip-1", 1000).allowed, true);
    assert.equal(limiter.check("ip-1", 2000).allowed, true);
    const blocked = limiter.check("ip-1", 3000);
    assert.equal(blocked.allowed, false);
    assert.ok(blocked.retryAfterSeconds >= 1);
  });

  it("getIndianMarketSession detects holidays, weekends, and open hours", () => {
    // Republic Day 2026-01-26 (IST)
    const holiday = getIndianMarketSession(new Date("2026-01-26T05:00:00Z"));
    assert.equal(holiday.state, "HOLIDAY");
    assert.equal(holiday.holidayName, "Republic Day");

    // Regular weekday 10:30 IST = 05:00 UTC (2026-12-02 is Wednesday)
    const open = getIndianMarketSession(new Date("2026-12-02T05:00:00Z"));
    assert.equal(open.state, "OPEN");

    // Sunday 2026-12-06
    const weekend = getIndianMarketSession(new Date("2026-12-06T05:00:00Z"));
    assert.equal(weekend.state, "CLOSED");
  });
});
