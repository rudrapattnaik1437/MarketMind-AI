import type {
  AIMarketInsight,
  ChartTimeframe,
  IndexSummary,
  MarketMover,
  OHLCVCandle,
  StockQuote,
  WatchlistItem,
} from "@/types/market";

/**
 * Sample Indian equity & index data for UI demonstration.
 * Clearly labeled as DEMO DATA in the UI — never presented as live prices.
 */

export const DEMO_INDICES: IndexSummary[] = [
  {
    symbol: "NIFTY 50",
    name: "NIFTY 50",
    exchange: "NSE",
    value: 24368.45,
    change: 184.2,
    changePercent: 0.76,
    freshness: "demo",
    updatedAt: "2026-12-02T09:45:00.000Z",
    isDemo: true,
  },
  {
    symbol: "SENSEX",
    name: "SENSEX",
    exchange: "BSE",
    value: 80142.9,
    change: 592.35,
    changePercent: 0.74,
    freshness: "demo",
    updatedAt: "2026-12-02T09:45:00.000Z",
    isDemo: true,
  },
  {
    symbol: "NIFTY BANK",
    name: "NIFTY BANK",
    exchange: "NSE",
    value: 52184.6,
    change: 412.8,
    changePercent: 0.8,
    freshness: "demo",
    updatedAt: "2026-12-02T09:45:00.000Z",
    isDemo: true,
  },
  {
    symbol: "NIFTY IT",
    name: "NIFTY IT",
    exchange: "NSE",
    value: 41890.15,
    change: -168.45,
    changePercent: -0.4,
    freshness: "demo",
    updatedAt: "2026-12-02T09:45:00.000Z",
    isDemo: true,
  },
];

export const DEMO_TOP_GAINERS: MarketMover[] = [
  {
    symbol: "TATAMOTORS",
    name: "Tata Motors Ltd.",
    exchange: "NSE",
    price: 942.6,
    changePercent: 4.18,
    volume: 14820400,
    sector: "Automobiles",
  },
  {
    symbol: "HDFCBANK",
    name: "HDFC Bank Ltd.",
    exchange: "NSE",
    price: 1748.25,
    changePercent: 2.94,
    volume: 18940210,
    sector: "Banking",
  },
  {
    symbol: "BHARTIARTL",
    name: "Bharti Airtel Ltd.",
    exchange: "NSE",
    price: 1624.8,
    changePercent: 2.41,
    volume: 6420100,
    sector: "Telecom",
  },
  {
    symbol: "ICICIBANK",
    name: "ICICI Bank Ltd.",
    exchange: "NSE",
    price: 1296.4,
    changePercent: 2.05,
    volume: 11250800,
    sector: "Banking",
  },
  {
    symbol: "RELIANCE",
    name: "Reliance Industries Ltd.",
    exchange: "NSE",
    price: 1318.75,
    changePercent: 1.72,
    volume: 15630900,
    sector: "Energy & Retail",
  },
];

export const DEMO_TOP_LOSERS: MarketMover[] = [
  {
    symbol: "INFY",
    name: "Infosys Ltd.",
    exchange: "NSE",
    price: 1842.3,
    changePercent: -2.14,
    volume: 8140300,
    sector: "IT Services",
  },
  {
    symbol: "WIPRO",
    name: "Wipro Ltd.",
    exchange: "NSE",
    price: 548.9,
    changePercent: -1.86,
    volume: 6910450,
    sector: "IT Services",
  },
  {
    symbol: "ASIANPAINT",
    name: "Asian Paints Ltd.",
    exchange: "NSE",
    price: 2496.5,
    changePercent: -1.52,
    volume: 2140600,
    sector: "Consumer",
  },
  {
    symbol: "SUNPHARMA",
    name: "Sun Pharmaceutical Ind.",
    exchange: "NSE",
    price: 1794.1,
    changePercent: -1.18,
    volume: 3020400,
    sector: "Healthcare",
  },
  {
    symbol: "TCS",
    name: "Tata Consultancy Services",
    exchange: "NSE",
    price: 4112.45,
    changePercent: -0.94,
    volume: 2890120,
    sector: "IT Services",
  },
];

export const DEMO_STOCK_CATALOG: StockQuote[] = [
  {
    symbol: "RELIANCE",
    name: "Reliance Industries Ltd.",
    exchange: "NSE",
    lastPrice: 1318.75,
    change: 22.3,
    changePercent: 1.72,
    open: 1298.0,
    high: 1324.5,
    low: 1294.2,
    previousClose: 1296.45,
    volume: 15630900,
    sector: "Energy & Retail",
    isDemo: true,
  },
  {
    symbol: "TCS",
    name: "Tata Consultancy Services",
    exchange: "NSE",
    lastPrice: 4112.45,
    change: -39.05,
    changePercent: -0.94,
    open: 4148.0,
    high: 4155.0,
    low: 4098.2,
    previousClose: 4151.5,
    volume: 2890120,
    sector: "IT Services",
    isDemo: true,
  },
  {
    symbol: "HDFCBANK",
    name: "HDFC Bank Ltd.",
    exchange: "NSE",
    lastPrice: 1748.25,
    change: 49.95,
    changePercent: 2.94,
    open: 1704.0,
    high: 1754.9,
    low: 1701.5,
    previousClose: 1698.3,
    volume: 18940210,
    sector: "Banking",
    isDemo: true,
  },
  {
    symbol: "INFY",
    name: "Infosys Ltd.",
    exchange: "NSE",
    lastPrice: 1842.3,
    change: -40.3,
    changePercent: -2.14,
    open: 1879.0,
    high: 1882.4,
    low: 1836.0,
    previousClose: 1882.6,
    volume: 8140300,
    sector: "IT Services",
    isDemo: true,
  },
  {
    symbol: "ICICIBANK",
    name: "ICICI Bank Ltd.",
    exchange: "NSE",
    lastPrice: 1296.4,
    change: 26.05,
    changePercent: 2.05,
    open: 1274.0,
    high: 1301.2,
    low: 1271.5,
    previousClose: 1270.35,
    volume: 11250800,
    sector: "Banking",
    isDemo: true,
  },
  {
    symbol: "TATAMOTORS",
    name: "Tata Motors Ltd.",
    exchange: "NSE",
    lastPrice: 942.6,
    change: 37.8,
    changePercent: 4.18,
    open: 908.0,
    high: 948.0,
    low: 906.2,
    previousClose: 904.8,
    volume: 14820400,
    sector: "Automobiles",
    isDemo: true,
  },
  {
    symbol: "BHARTIARTL",
    name: "Bharti Airtel Ltd.",
    exchange: "NSE",
    lastPrice: 1624.8,
    change: 38.25,
    changePercent: 2.41,
    open: 1590.0,
    high: 1631.0,
    low: 1588.4,
    previousClose: 1586.55,
    volume: 6420100,
    sector: "Telecom",
    isDemo: true,
  },
  {
    symbol: "SBIN",
    name: "State Bank of India",
    exchange: "NSE",
    lastPrice: 834.15,
    change: 11.4,
    changePercent: 1.39,
    open: 824.5,
    high: 838.9,
    low: 821.0,
    previousClose: 822.75,
    volume: 16420000,
    sector: "Banking",
    isDemo: true,
  },
];

export const DEMO_WATCHLIST: WatchlistItem[] = [
  {
    symbol: "RELIANCE",
    name: "Reliance Industries Ltd.",
    exchange: "NSE",
    price: 1318.75,
    change: 22.3,
    changePercent: 1.72,
    volume: 15630900,
    sector: "Energy & Retail",
  },
  {
    symbol: "HDFCBANK",
    name: "HDFC Bank Ltd.",
    exchange: "NSE",
    price: 1748.25,
    change: 49.95,
    changePercent: 2.94,
    volume: 18940210,
    sector: "Banking",
  },
  {
    symbol: "TCS",
    name: "Tata Consultancy Services",
    exchange: "NSE",
    price: 4112.45,
    change: -39.05,
    changePercent: -0.94,
    volume: 2890120,
    sector: "IT Services",
  },
  {
    symbol: "INFY",
    name: "Infosys Ltd.",
    exchange: "NSE",
    price: 1842.3,
    change: -40.3,
    changePercent: -2.14,
    volume: 8140300,
    sector: "IT Services",
  },
  {
    symbol: "TATAMOTORS",
    name: "Tata Motors Ltd.",
    exchange: "NSE",
    price: 942.6,
    change: 37.8,
    changePercent: 4.18,
    volume: 14820400,
    sector: "Automobiles",
  },
  {
    symbol: "ICICIBANK",
    name: "ICICI Bank Ltd.",
    exchange: "NSE",
    price: 1296.4,
    change: 26.05,
    changePercent: 2.05,
    volume: 11250800,
    sector: "Banking",
  },
];

export const DEMO_AI_INSIGHTS: AIMarketInsight[] = [
  {
    id: "insight-1",
    title: "Private Banks Drive Nifty Bank Breakout",
    category: "Sector",
    sentiment: "bullish",
    summary:
      "Heavyweight private lenders (HDFCBANK, ICICIBANK) led index gains on above-average institutional volume, lifting NIFTY BANK +0.80%.",
    relatedSymbols: ["HDFCBANK", "ICICIBANK", "SBIN"],
    timestamp: "Sample Session · 15:15 IST",
  },
  {
    id: "insight-2",
    title: "IT Services Consolidate After Recent Rally",
    category: "Momentum",
    sentiment: "bearish",
    summary:
      "NIFTY IT slipped -0.40% as INFY and WIPRO faced profit-booking near short-term resistance levels.",
    relatedSymbols: ["INFY", "WIPRO", "TCS"],
    timestamp: "Sample Session · 14:40 IST",
  },
  {
    id: "insight-3",
    title: "Auto & Telecom Show Relative Strength",
    category: "Macro",
    sentiment: "bullish",
    summary:
      "TATAMOTORS (+4.18%) and BHARTIARTL (+2.41%) outperformed broader benchmarks with strong breadth across large-cap cyclicals.",
    relatedSymbols: ["TATAMOTORS", "BHARTIARTL"],
    timestamp: "Sample Session · 13:20 IST",
  },
];

const TIMEFRAME_CONFIG: Record<
  ChartTimeframe,
  { points: number; stepSeconds: number; volatility: number }
> = {
  "1D": { points: 48, stepSeconds: 900, volatility: 0.0035 },
  "1W": { points: 35, stepSeconds: 14400, volatility: 0.007 },
  "1M": { points: 30, stepSeconds: 86400, volatility: 0.012 },
  "3M": { points: 65, stepSeconds: 86400, volatility: 0.015 },
  "6M": { points: 130, stepSeconds: 86400, volatility: 0.018 },
  "1Y": { points: 252, stepSeconds: 86400, volatility: 0.02 },
};

/**
 * Deterministic demo OHLCV + volume generator for chart visualization.
 * Produces consistent candles per symbol & timeframe without Math.random().
 */
export function getDemoCandles(
  symbol: string,
  timeframe: ChartTimeframe
): OHLCVCandle[] {
  const stock =
    DEMO_STOCK_CATALOG.find((s) => s.symbol === symbol) ??
    DEMO_STOCK_CATALOG[0];
  const { points, stepSeconds, volatility } = TIMEFRAME_CONFIG[timeframe];

  const symbolSeed = symbol
    .split("")
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  // Anchor end time to a fixed recent UTC timestamp (seconds)
  const anchorTime = 1764666000; // 2025-12-02 09:00:00 UTC
  const startTime = anchorTime - points * stepSeconds;

  const candles: OHLCVCandle[] = [];
  let price = stock.lastPrice * (1 - volatility * 3.5);

  for (let i = 0; i < points; i++) {
    const wave =
      Math.sin((i + symbolSeed) * 0.42) * 0.6 +
      Math.cos((i * 1.7 + symbolSeed) * 0.21) * 0.4;
    const drift = 0.0012;
    const deltaPct = wave * volatility + drift;

    const open = Number(price.toFixed(2));
    const close = Number((open * (1 + deltaPct)).toFixed(2));
    const wickScale = Math.abs(Math.sin(i + symbolSeed)) * volatility * 0.65;
    const high = Number(
      (Math.max(open, close) * (1 + wickScale)).toFixed(2)
    );
    const low = Number(
      (Math.min(open, close) * (1 - wickScale)).toFixed(2)
    );

    const baseVol = Math.max(120000, Math.round(stock.volume / 24));
    const volume = Math.round(
      baseVol * (0.65 + Math.abs(Math.sin((i + 3) * 0.7)) * 1.1)
    );

    const timestamp = startTime + i * stepSeconds;
    const time =
      stepSeconds >= 86400
        ? new Date(timestamp * 1000).toISOString().slice(0, 10)
        : timestamp;

    candles.push({ time, open, high, low, close, volume });
    price = close;
  }

  return candles;
}
