import type { Exchange } from "@/types/market";

export const INDIAN_MARKET_TIMEZONE = "Asia/Kolkata";

export const MARKET_HOURS_IST = {
  preOpenStart: "09:00",
  marketOpen: "09:15",
  marketClose: "15:30",
  postCloseEnd: "16:00",
} as const;

export interface BenchmarkIndex {
  symbol: string;
  name: string;
  exchange: Exchange;
}

export const BENCHMARK_INDICES: BenchmarkIndex[] = [
  { symbol: "NIFTY 50", name: "NIFTY 50", exchange: "NSE" },
  { symbol: "SENSEX", name: "SENSEX", exchange: "BSE" },
  { symbol: "NIFTY BANK", name: "NIFTY BANK", exchange: "NSE" },
  { symbol: "NIFTY IT", name: "NIFTY IT", exchange: "NSE" },
];
