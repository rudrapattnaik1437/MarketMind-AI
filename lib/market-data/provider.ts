import type {
  ChartTimeframe,
  CompanyProfile,
  DataMode,
  Exchange,
  HistoricalSeriesResult,
  IndexSummary,
  MarketMoversResult,
  StockQuote,
} from "@/types/market";

export type MarketDataErrorCode =
  | "MISSING_CREDENTIALS"
  | "UNSUPPORTED_MARKET"
  | "RATE_LIMITED"
  | "NOT_FOUND"
  | "MARKET_HOLIDAY"
  | "UPSTREAM_ERROR"
  | "INVALID_REQUEST";

export class MarketDataError extends Error {
  readonly code: MarketDataErrorCode;
  readonly status: number;
  readonly provider: string;

  constructor(
    message: string,
    code: MarketDataErrorCode,
    status = 502,
    provider = "unknown"
  ) {
    super(message);
    this.name = "MarketDataError";
    this.code = code;
    this.status = status;
    this.provider = provider;
  }
}

/**
 * Provider-agnostic interface for Indian equity market data (NSE & BSE).
 * Implement this interface to plug in any licensed market data vendor.
 */
export interface MarketDataProvider {
  readonly name: string;
  readonly dataMode: DataMode;

  getQuote(symbol: string, exchange: Exchange): Promise<StockQuote>;

  getHistoricalCandles(
    symbol: string,
    exchange: Exchange,
    timeframe: ChartTimeframe
  ): Promise<HistoricalSeriesResult>;

  getIndices(): Promise<IndexSummary[]>;

  getCompanyProfile(
    symbol: string,
    exchange: Exchange
  ): Promise<CompanyProfile>;

  /** Optional: providers that do not expose top gainers/losers return supported: false. */
  getMarketMovers?(): Promise<MarketMoversResult>;
}
