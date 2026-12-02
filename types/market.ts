export type Exchange = "NSE" | "BSE";

export type ChartTimeframe = "1D" | "1W" | "1M" | "3M" | "6M" | "1Y";

export type ChartType = "candlestick" | "line";

export type DataFreshness = "realtime" | "delayed" | "historical" | "demo";

export type DataMode = "live" | "demo";

export type MarketSessionState = "OPEN" | "PRE_OPEN" | "CLOSED" | "HOLIDAY";

export interface MarketSessionInfo {
  state: MarketSessionState;
  label: string;
  timezone: "Asia/Kolkata";
  holidayName?: string;
  checkedAt: string;
}

export interface StockSymbol {
  symbol: string;
  name: string;
  exchange: Exchange;
  isin?: string;
  sector?: string;
}

export interface CompanyProfile {
  symbol: string;
  name: string;
  exchange: Exchange;
  sector: string | null;
  industry: string | null;
  currency: string;
  isin?: string | null;
  description?: string | null;
  freshness: DataFreshness;
  updatedAt: string;
}

export interface StockQuote {
  symbol: string;
  name: string;
  exchange: Exchange;
  lastPrice: number;
  change: number;
  changePercent: number;
  open: number;
  high: number;
  low: number;
  previousClose: number;
  volume: number;
  sector?: string;
  freshness?: DataFreshness;
  updatedAt?: string;
  isDemo?: boolean;
}

export interface IndexSummary {
  symbol: string;
  name: string;
  exchange: Exchange;
  value: number | null;
  change: number | null;
  changePercent: number | null;
  freshness: DataFreshness;
  updatedAt: string;
  unavailableReason?: string;
  isDemo: boolean;
}

export interface MarketMover {
  symbol: string;
  name: string;
  exchange: Exchange;
  price: number;
  changePercent: number;
  volume: number;
  sector: string;
}

export interface MarketMoversResult {
  supported: boolean;
  gainers: MarketMover[];
  losers: MarketMover[];
  freshness: DataFreshness;
  updatedAt: string;
  reason?: string;
}

export interface WatchlistItem {
  symbol: string;
  name: string;
  exchange: Exchange;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  sector: string;
}

export interface AIMarketInsight {
  id: string;
  title: string;
  category: "Macro" | "Sector" | "Momentum" | "Risk";
  sentiment: "bullish" | "bearish" | "neutral";
  summary: string;
  relatedSymbols: string[];
  timestamp: string;
}

export interface OHLCVCandle {
  /** Unix timestamp in seconds or YYYY-MM-DD string for TradingView Lightweight Charts */
  time: string | number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export interface HistoricalSeriesResult {
  symbol: string;
  exchange: Exchange;
  timeframe: ChartTimeframe;
  candles: OHLCVCandle[];
  freshness: DataFreshness;
  updatedAt: string;
  provider: string;
}

export interface MarketOverviewPayload {
  dataMode: DataMode;
  provider: string;
  marketSession: MarketSessionInfo;
  indices: IndexSummary[];
  movers: MarketMoversResult;
  watchlist: WatchlistItem[];
  updatedAt: string;
}

export interface PortfolioHolding {
  id: string;
  symbol: string;
  exchange: Exchange;
  quantity: number;
  averagePrice: number;
  createdAt: string;
}

export interface AIResearchRequest {
  symbol: string;
  exchange: Exchange;
  prompt?: string;
}

export interface AIResearchResponse {
  symbol: string;
  exchange: Exchange;
  summary: string;
  generatedAt: string;
}
