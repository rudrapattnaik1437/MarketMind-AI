import {
  computeTechnicalSummary,
  type TechnicalSummary,
} from "../indicators/technical";
import { getIndianMarketSession } from "../market-data/market-hours";
import { getMarketDataService } from "../market-data/service";
import type {
  CompanyProfile,
  DataFreshness,
  DataMode,
  StockQuote,
} from "@/types/market";
import type { RecognizedSymbol } from "./symbol-extractor";

export interface AISourceReference {
  symbol: string;
  exchange: string;
  provider: string;
  dataMode: DataMode;
  freshness: DataFreshness;
  updatedAt: string;
  label: string;
}

export interface StructuredStockContext {
  symbol: string;
  exchange: string;
  quote: StockQuote | null;
  profile: CompanyProfile | null;
  technical: TechnicalSummary | null;
  error?: string;
}

export interface AIResearchContext {
  dataMode: DataMode;
  provider: string;
  marketSessionLabel: string;
  marketSessionCheckedAt: string;
  stocks: StructuredStockContext[];
  sources: AISourceReference[];
  unavailableDataNotes: string[];
}

/**
 * Fetch real structured market data, technical indicators, and company profiles
 * before invoking Gemini so responses are grounded in verified timestamps.
 */
export async function buildAIResearchContext(
  symbols: RecognizedSymbol[],
  clientKey = "ai-analyst"
): Promise<AIResearchContext> {
  const service = getMarketDataService();
  const marketSession = getIndianMarketSession();
  const sources: AISourceReference[] = [];

  const stocks: StructuredStockContext[] = await Promise.all(
    symbols.map(async ({ symbol, exchange }) => {
      const [quoteRes, historyRes, profileRes] = await Promise.allSettled([
        service.getQuote(symbol, exchange, clientKey),
        service.getHistoricalCandles(symbol, exchange, "3M", clientKey),
        service.getCompanyProfile(symbol, exchange, clientKey),
      ]);

      const quote = quoteRes.status === "fulfilled" ? quoteRes.value : null;
      const history =
        historyRes.status === "fulfilled" ? historyRes.value : null;
      const profile =
        profileRes.status === "fulfilled" ? profileRes.value : null;

      const technical = history
        ? computeTechnicalSummary(history.candles)
        : null;

      if (quote) {
        sources.push({
          symbol,
          exchange,
          provider: service.providerName,
          dataMode: service.dataMode,
          freshness: quote.freshness ?? "demo",
          updatedAt: quote.updatedAt ?? new Date().toISOString(),
          label: `${exchange}:${symbol} Quote (${service.providerName})`,
        });
      }

      if (history) {
        sources.push({
          symbol,
          exchange,
          provider: history.provider,
          dataMode: service.dataMode,
          freshness: history.freshness,
          updatedAt: history.updatedAt,
          label: `${exchange}:${symbol} 3M OHLCV & Technicals`,
        });
      }

      const errors: string[] = [];
      if (quoteRes.status === "rejected") {
        errors.push(
          quoteRes.reason instanceof Error
            ? quoteRes.reason.message
            : "Quote unavailable"
        );
      }
      if (historyRes.status === "rejected") {
        errors.push(
          historyRes.reason instanceof Error
            ? historyRes.reason.message
            : "Historical OHLCV unavailable"
        );
      }

      return {
        symbol,
        exchange,
        quote,
        profile,
        technical,
        error: errors.length > 0 ? errors.join("; ") : undefined,
      };
    })
  );

  const unavailableDataNotes = [
    "Detailed quarterly/annual financial statements (Revenue growth, Net profit growth, EPS, P/E, P/B, ROE, ROCE, Debt-to-Equity, Cash Flow) are NOT connected to a fundamentals feed yet; state explicitly that these metrics are unavailable unless provided in the data.",
    "Live financial news and corporate filings feed are NOT connected yet; state explicitly that live news is unavailable rather than inventing headlines.",
  ];

  return {
    dataMode: service.dataMode,
    provider: service.providerName,
    marketSessionLabel: marketSession.label,
    marketSessionCheckedAt: marketSession.checkedAt,
    stocks,
    sources,
    unavailableDataNotes,
  };
}
