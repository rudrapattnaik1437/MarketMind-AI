import type {
  ChartTimeframe,
  CompanyProfile,
  Exchange,
  HistoricalSeriesResult,
  IndexSummary,
  MarketMoversResult,
  MarketOverviewPayload,
  StockQuote,
  WatchlistItem,
} from "@/types/market";
import { TTLCache } from "./cache";
import { DEMO_WATCHLIST } from "./demo-data";
import { getIndianMarketSession } from "./market-hours";
import { MarketDataError, type MarketDataProvider } from "./provider";
import { DemoMarketDataProvider } from "./providers/demo-provider";
import { TwelveDataProvider } from "./providers/twelvedata-provider";
import { SlidingWindowRateLimiter } from "./rate-limiter";

const QUOTE_TTL_MS = 30_000;
const HISTORY_TTL_MS = 300_000;
const PROFILE_TTL_MS = 3_600_000;
const OVERVIEW_TTL_MS = 30_000;

export class MarketDataService {
  private readonly cache: TTLCache;
  private readonly rateLimiter: SlidingWindowRateLimiter;
  private readonly provider: MarketDataProvider;

  constructor(options?: {
    provider?: MarketDataProvider;
    cache?: TTLCache;
    rateLimiter?: SlidingWindowRateLimiter;
  }) {
    this.cache = options?.cache ?? new TTLCache(500);
    this.rateLimiter =
      options?.rateLimiter ?? new SlidingWindowRateLimiter(60, 60_000);
    this.provider = options?.provider ?? resolveConfiguredProvider();
  }

  get providerName(): string {
    return this.provider.name;
  }

  get dataMode() {
    return this.provider.dataMode;
  }

  enforceRateLimit(clientKey: string): void {
    const result = this.rateLimiter.check(clientKey);
    if (!result.allowed) {
      throw new MarketDataError(
        `Rate limit exceeded. Retry after ${result.retryAfterSeconds}s.`,
        "RATE_LIMITED",
        429,
        this.provider.name
      );
    }
  }

  async getQuote(
    symbol: string,
    exchange: Exchange = "NSE",
    clientKey = "server"
  ): Promise<StockQuote> {
    this.enforceRateLimit(clientKey);
    const normalized = symbol.trim().toUpperCase();
    if (!normalized) {
      throw new MarketDataError(
        "Stock symbol is required.",
        "INVALID_REQUEST",
        400,
        this.provider.name
      );
    }

    const cacheKey = `quote:${this.provider.name}:${exchange}:${normalized}`;
    const cached = this.cache.get<StockQuote>(cacheKey);
    if (cached) return cached;

    const quote = await this.provider.getQuote(normalized, exchange);
    this.cache.set(cacheKey, quote, QUOTE_TTL_MS);
    return quote;
  }

  async getHistoricalCandles(
    symbol: string,
    exchange: Exchange = "NSE",
    timeframe: ChartTimeframe = "1M",
    clientKey = "server"
  ): Promise<HistoricalSeriesResult> {
    this.enforceRateLimit(clientKey);
    const normalized = symbol.trim().toUpperCase();
    if (!normalized) {
      throw new MarketDataError(
        "Stock symbol is required.",
        "INVALID_REQUEST",
        400,
        this.provider.name
      );
    }

    const cacheKey = `history:${this.provider.name}:${exchange}:${normalized}:${timeframe}`;
    const cached = this.cache.get<HistoricalSeriesResult>(cacheKey);
    if (cached) return cached;

    const history = await this.provider.getHistoricalCandles(
      normalized,
      exchange,
      timeframe
    );
    this.cache.set(cacheKey, history, HISTORY_TTL_MS);
    return history;
  }

  async getCompanyProfile(
    symbol: string,
    exchange: Exchange = "NSE",
    clientKey = "server"
  ): Promise<CompanyProfile> {
    this.enforceRateLimit(clientKey);
    const normalized = symbol.trim().toUpperCase();
    if (!normalized) {
      throw new MarketDataError(
        "Stock symbol is required.",
        "INVALID_REQUEST",
        400,
        this.provider.name
      );
    }

    const cacheKey = `profile:${this.provider.name}:${exchange}:${normalized}`;
    const cached = this.cache.get<CompanyProfile>(cacheKey);
    if (cached) return cached;

    const profile = await this.provider.getCompanyProfile(normalized, exchange);
    this.cache.set(cacheKey, profile, PROFILE_TTL_MS);
    return profile;
  }

  async getIndices(clientKey = "server"): Promise<IndexSummary[]> {
    this.enforceRateLimit(clientKey);
    const cacheKey = `indices:${this.provider.name}`;
    const cached = this.cache.get<IndexSummary[]>(cacheKey);
    if (cached) return cached;

    const indices = await this.provider.getIndices();
    this.cache.set(cacheKey, indices, OVERVIEW_TTL_MS);
    return indices;
  }

  async getMarketMovers(clientKey = "server"): Promise<MarketMoversResult> {
    this.enforceRateLimit(clientKey);
    if (!this.provider.getMarketMovers) {
      return {
        supported: false,
        gainers: [],
        losers: [],
        freshness: this.provider.dataMode === "demo" ? "demo" : "delayed",
        updatedAt: new Date().toISOString(),
        reason: `Provider '${this.provider.name}' does not support market movers.`,
      };
    }

    const cacheKey = `movers:${this.provider.name}`;
    const cached = this.cache.get<MarketMoversResult>(cacheKey);
    if (cached) return cached;

    const movers = await this.provider.getMarketMovers();
    this.cache.set(cacheKey, movers, OVERVIEW_TTL_MS);
    return movers;
  }

  async getMarketOverview(
    clientKey = "server"
  ): Promise<MarketOverviewPayload> {
    this.enforceRateLimit(clientKey);
    const cacheKey = `overview:${this.provider.name}`;
    const cached = this.cache.get<MarketOverviewPayload>(cacheKey);
    if (cached) return cached;

    const marketSession = getIndianMarketSession();

    const [indices, movers] = await Promise.all([
      this.provider.getIndices(),
      this.provider.getMarketMovers
        ? this.provider.getMarketMovers()
        : Promise.resolve<MarketMoversResult>({
            supported: false,
            gainers: [],
            losers: [],
            freshness: this.provider.dataMode === "demo" ? "demo" : "delayed",
            updatedAt: new Date().toISOString(),
            reason: `Provider '${this.provider.name}' does not support market movers.`,
          }),
    ]);

    let watchlist: WatchlistItem[] = [];
    if (this.provider.dataMode === "demo") {
      watchlist = DEMO_WATCHLIST;
    } else {
      const watchSymbols = ["RELIANCE", "HDFCBANK", "TCS", "INFY"] as const;
      const quoteResults = await Promise.allSettled(
        watchSymbols.map((sym) => this.provider.getQuote(sym, "NSE"))
      );
      watchlist = quoteResults
        .filter(
          (r): r is PromiseFulfilledResult<StockQuote> =>
            r.status === "fulfilled"
        )
        .map((r) => ({
          symbol: r.value.symbol,
          name: r.value.name,
          exchange: r.value.exchange,
          price: r.value.lastPrice,
          change: r.value.change,
          changePercent: r.value.changePercent,
          volume: r.value.volume,
          sector: r.value.sector ?? "Equities",
        }));
    }

    const payload: MarketOverviewPayload = {
      dataMode: this.provider.dataMode,
      provider: this.provider.name,
      marketSession,
      indices,
      movers,
      watchlist,
      updatedAt: new Date().toISOString(),
    };

    this.cache.set(cacheKey, payload, OVERVIEW_TTL_MS);
    return payload;
  }
}

export function resolveConfiguredProvider(): MarketDataProvider {
  const apiKey = process.env.MARKET_DATA_API_KEY?.trim();
  const requestedProvider = (
    process.env.MARKET_DATA_PROVIDER ?? "twelvedata"
  )
    .trim()
    .toLowerCase();

  if (!apiKey || requestedProvider === "demo") {
    return new DemoMarketDataProvider();
  }

  if (requestedProvider === "twelvedata") {
    return new TwelveDataProvider(apiKey);
  }

  throw new MarketDataError(
    `Unsupported MARKET_DATA_PROVIDER '${requestedProvider}'.`,
    "INVALID_REQUEST",
    500,
    requestedProvider
  );
}

let singletonService: MarketDataService | null = null;

export function getMarketDataService(): MarketDataService {
  if (!singletonService) {
    singletonService = new MarketDataService();
  }
  return singletonService;
}
