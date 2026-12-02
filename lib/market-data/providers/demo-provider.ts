import type {
  ChartTimeframe,
  CompanyProfile,
  Exchange,
  HistoricalSeriesResult,
  IndexSummary,
  MarketMoversResult,
  StockQuote,
} from "@/types/market";
import {
  DEMO_INDICES,
  DEMO_STOCK_CATALOG,
  DEMO_TOP_GAINERS,
  DEMO_TOP_LOSERS,
  getDemoCandles,
} from "../demo-data";
import { MarketDataError, type MarketDataProvider } from "../provider";

/**
 * Clearly-labeled Demo provider used ONLY when no live provider credentials
 * are configured. Never used as a silent fallback for failed live requests.
 */
export class DemoMarketDataProvider implements MarketDataProvider {
  readonly name = "demo";
  readonly dataMode = "demo" as const;

  async getQuote(symbol: string, exchange: Exchange): Promise<StockQuote> {
    const normalized = symbol.trim().toUpperCase();
    const match = DEMO_STOCK_CATALOG.find(
      (s) => s.symbol === normalized && (s.exchange === exchange || exchange === "NSE")
    );

    if (!match) {
      throw new MarketDataError(
        `Symbol ${exchange}:${normalized} is not in the demo catalog.`,
        "NOT_FOUND",
        404,
        this.name
      );
    }

    return {
      ...match,
      exchange,
      freshness: "demo",
      updatedAt: new Date().toISOString(),
      isDemo: true,
    };
  }

  async getHistoricalCandles(
    symbol: string,
    exchange: Exchange,
    timeframe: ChartTimeframe
  ): Promise<HistoricalSeriesResult> {
    const normalized = symbol.trim().toUpperCase();
    const match = DEMO_STOCK_CATALOG.find((s) => s.symbol === normalized);

    if (!match) {
      throw new MarketDataError(
        `Historical demo data is unavailable for ${exchange}:${normalized}.`,
        "NOT_FOUND",
        404,
        this.name
      );
    }

    return {
      symbol: normalized,
      exchange,
      timeframe,
      candles: getDemoCandles(normalized, timeframe),
      freshness: "demo",
      updatedAt: new Date().toISOString(),
      provider: this.name,
    };
  }

  async getIndices(): Promise<IndexSummary[]> {
    const now = new Date().toISOString();
    return DEMO_INDICES.map((idx) => ({
      ...idx,
      freshness: "demo" as const,
      updatedAt: now,
      isDemo: true,
    }));
  }

  async getCompanyProfile(
    symbol: string,
    exchange: Exchange
  ): Promise<CompanyProfile> {
    const normalized = symbol.trim().toUpperCase();
    const match = DEMO_STOCK_CATALOG.find((s) => s.symbol === normalized);

    if (!match) {
      throw new MarketDataError(
        `Company profile not found in demo catalog for ${exchange}:${normalized}.`,
        "NOT_FOUND",
        404,
        this.name
      );
    }

    return {
      symbol: normalized,
      name: match.name,
      exchange,
      sector: match.sector ?? null,
      industry: match.sector ?? null,
      currency: "INR",
      isin: null,
      description: `Sample profile for ${match.name} (${exchange}:${normalized}).`,
      freshness: "demo",
      updatedAt: new Date().toISOString(),
    };
  }

  async getMarketMovers(): Promise<MarketMoversResult> {
    return {
      supported: true,
      gainers: DEMO_TOP_GAINERS,
      losers: DEMO_TOP_LOSERS,
      freshness: "demo",
      updatedAt: new Date().toISOString(),
    };
  }
}
