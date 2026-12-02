export type Exchange = "NSE" | "BSE";

export type ChartTimeframe = "1D" | "1W" | "1M" | "3M" | "6M" | "1Y";

export type ChartType = "candlestick" | "line";

export interface StockSymbol {
  symbol: string;
  name: string;
  exchange: Exchange;
  isin?: string;
  sector?: string;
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
  isDemo?: boolean;
}

export interface IndexSummary {
  symbol: string;
  name: string;
  exchange: Exchange;
  value: number;
  change: number;
  changePercent: number;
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
