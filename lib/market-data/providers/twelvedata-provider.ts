import type {
  ChartTimeframe,
  CompanyProfile,
  DataFreshness,
  Exchange,
  HistoricalSeriesResult,
  IndexSummary,
  MarketMoversResult,
  OHLCVCandle,
  StockQuote,
} from "@/types/market";
import { MarketDataError, type MarketDataProvider } from "../provider";

const TWELVEDATA_BASE_URL = "https://api.twelvedata.com";

const TIMEFRAME_TO_TWELVEDATA: Record<
  ChartTimeframe,
  { interval: string; outputsize: number; isIntraday: boolean }
> = {
  "1D": { interval: "15min", outputsize: 32, isIntraday: true },
  "1W": { interval: "1h", outputsize: 45, isIntraday: true },
  "1M": { interval: "1day", outputsize: 22, isIntraday: false },
  "3M": { interval: "1day", outputsize: 66, isIntraday: false },
  "6M": { interval: "1day", outputsize: 132, isIntraday: false },
  "1Y": { interval: "1day", outputsize: 252, isIntraday: false },
};

const INDEX_SYMBOLS: Array<{
  symbol: string;
  name: string;
  exchange: Exchange;
  vendorSymbol: string;
}> = [
  {
    symbol: "NIFTY 50",
    name: "NIFTY 50",
    exchange: "NSE",
    vendorSymbol: "NIFTY:NSE",
  },
  {
    symbol: "SENSEX",
    name: "SENSEX",
    exchange: "BSE",
    vendorSymbol: "SENSEX:BSE",
  },
  {
    symbol: "NIFTY BANK",
    name: "NIFTY BANK",
    exchange: "NSE",
    vendorSymbol: "BANKNIFTY:NSE",
  },
  {
    symbol: "NIFTY IT",
    name: "NIFTY IT",
    exchange: "NSE",
    vendorSymbol: "CNXIT:NSE",
  },
];

interface TwelveDataQuoteResponse {
  symbol?: string;
  name?: string;
  exchange?: string;
  open?: string;
  high?: string;
  low?: string;
  close?: string;
  previous_close?: string;
  change?: string;
  percent_change?: string;
  volume?: string;
  is_market_open?: boolean;
  datetime?: string;
  code?: number;
  message?: string;
  status?: string;
}

interface TwelveDataTimeSeriesResponse {
  meta?: {
    symbol?: string;
    exchange?: string;
    interval?: string;
  };
  values?: Array<{
    datetime: string;
    open: string;
    high: string;
    low: string;
    close: string;
    volume?: string;
  }>;
  code?: number;
  message?: string;
  status?: string;
}

interface TwelveDataProfileResponse {
  symbol?: string;
  name?: string;
  exchange?: string;
  sector?: string;
  industry?: string;
  description?: string;
  code?: number;
  message?: string;
  status?: string;
}

export class TwelveDataProvider implements MarketDataProvider {
  readonly name = "twelvedata";
  readonly dataMode = "live" as const;

  constructor(
    private readonly apiKey: string,
    private readonly fetchFn: typeof fetch = fetch
  ) {
    if (!apiKey) {
      throw new MarketDataError(
        "MARKET_DATA_API_KEY is required for TwelveDataProvider.",
        "MISSING_CREDENTIALS",
        503,
        this.name
      );
    }
  }

  private toVendorSymbol(symbol: string, exchange: Exchange): string {
    return `${symbol.trim().toUpperCase()}:${exchange}`;
  }

  private async requestJson<T extends { code?: number; message?: string; status?: string }>(
    path: string,
    params: Record<string, string | number>
  ): Promise<T> {
    const url = new URL(`${TWELVEDATA_BASE_URL}${path}`);
    Object.entries(params).forEach(([k, v]) =>
      url.searchParams.set(k, String(v))
    );
    url.searchParams.set("apikey", this.apiKey);

    let res: Response;
    try {
      res = await this.fetchFn(url.toString(), {
        method: "GET",
        cache: "no-store",
      });
    } catch (err) {
      throw new MarketDataError(
        `Network error contacting market data provider: ${
          err instanceof Error ? err.message : "Unknown error"
        }`,
        "UPSTREAM_ERROR",
        502,
        this.name
      );
    }

    const payload = (await res.json()) as T;

    if (!res.ok || payload.status === "error") {
      const code = payload.code ?? res.status;
      const msg = payload.message ?? `Upstream returned HTTP ${res.status}`;

      if (code === 429) {
        throw new MarketDataError(msg, "RATE_LIMITED", 429, this.name);
      }
      if (code === 401 || code === 403) {
        throw new MarketDataError(
          `Provider authorization or Indian exchange entitlement error: ${msg}`,
          "UNSUPPORTED_MARKET",
          403,
          this.name
        );
      }
      if (code === 404 || code === 400) {
        throw new MarketDataError(msg, "NOT_FOUND", 404, this.name);
      }

      throw new MarketDataError(msg, "UPSTREAM_ERROR", 502, this.name);
    }

    return payload;
  }

  async getQuote(symbol: string, exchange: Exchange): Promise<StockQuote> {
    const normalized = symbol.trim().toUpperCase();
    const data = await this.requestJson<TwelveDataQuoteResponse>("/quote", {
      symbol: this.toVendorSymbol(normalized, exchange),
    });

    const lastPrice = Number(data.close);
    if (!Number.isFinite(lastPrice)) {
      throw new MarketDataError(
        `Incomplete quote data returned for ${exchange}:${normalized}.`,
        "UPSTREAM_ERROR",
        502,
        this.name
      );
    }

    const freshness: DataFreshness = data.is_market_open ? "realtime" : "delayed";

    return {
      symbol: normalized,
      name: data.name ?? normalized,
      exchange,
      lastPrice,
      change: Number(data.change ?? 0),
      changePercent: Number(data.percent_change ?? 0),
      open: Number(data.open ?? lastPrice),
      high: Number(data.high ?? lastPrice),
      low: Number(data.low ?? lastPrice),
      previousClose: Number(data.previous_close ?? lastPrice),
      volume: Number(data.volume ?? 0),
      freshness,
      updatedAt: new Date().toISOString(),
      isDemo: false,
    };
  }

  async getHistoricalCandles(
    symbol: string,
    exchange: Exchange,
    timeframe: ChartTimeframe
  ): Promise<HistoricalSeriesResult> {
    const normalized = symbol.trim().toUpperCase();
    const config = TIMEFRAME_TO_TWELVEDATA[timeframe];

    const data = await this.requestJson<TwelveDataTimeSeriesResponse>(
      "/time_series",
      {
        symbol: this.toVendorSymbol(normalized, exchange),
        interval: config.interval,
        outputsize: config.outputsize,
      }
    );

    const values = data.values ?? [];
    if (values.length === 0) {
      throw new MarketDataError(
        `No historical candles returned for ${exchange}:${normalized}.`,
        "NOT_FOUND",
        404,
        this.name
      );
    }

    // Twelve Data returns newest first; Lightweight Charts requires ascending order.
    const candles: OHLCVCandle[] = [...values]
      .reverse()
      .map((bar) => {
        const time = config.isIntraday
          ? Math.floor(new Date(bar.datetime.replace(" ", "T") + "+05:30").getTime() / 1000)
          : bar.datetime.slice(0, 10);

        return {
          time,
          open: Number(bar.open),
          high: Number(bar.high),
          low: Number(bar.low),
          close: Number(bar.close),
          volume: bar.volume !== undefined ? Number(bar.volume) : undefined,
        };
      });

    return {
      symbol: normalized,
      exchange,
      timeframe,
      candles,
      freshness: config.isIntraday ? "delayed" : "historical",
      updatedAt: new Date().toISOString(),
      provider: this.name,
    };
  }

  async getIndices(): Promise<IndexSummary[]> {
    const results = await Promise.allSettled(
      INDEX_SYMBOLS.map(async (idx) => {
        const data = await this.requestJson<TwelveDataQuoteResponse>("/quote", {
          symbol: idx.vendorSymbol,
        });
        const value = Number(data.close);
        if (!Number.isFinite(value)) {
          throw new MarketDataError(
            `Unavailable index quote for ${idx.symbol}`,
            "UPSTREAM_ERROR",
            502,
            this.name
          );
        }
        return {
          symbol: idx.symbol,
          name: idx.name,
          exchange: idx.exchange,
          value,
          change: Number(data.change ?? 0),
          changePercent: Number(data.percent_change ?? 0),
          freshness: (data.is_market_open
            ? "realtime"
            : "delayed") as DataFreshness,
          updatedAt: new Date().toISOString(),
          isDemo: false,
        } satisfies IndexSummary;
      })
    );

    const fulfilledCount = results.filter(
      (r) => r.status === "fulfilled"
    ).length;

    if (fulfilledCount === 0) {
      const firstError = results.find((r) => r.status === "rejected");
      if (firstError && firstError.status === "rejected") {
        throw firstError.reason;
      }
    }

    const now = new Date().toISOString();
    return results.map((res, i) => {
      const meta = INDEX_SYMBOLS[i];
      if (res.status === "fulfilled") {
        return res.value;
      }
      return {
        symbol: meta.symbol,
        name: meta.name,
        exchange: meta.exchange,
        value: null,
        change: null,
        changePercent: null,
        freshness: "delayed" as const,
        updatedAt: now,
        unavailableReason:
          res.reason instanceof Error
            ? res.reason.message
            : "Index data unavailable from provider",
        isDemo: false,
      };
    });
  }

  async getCompanyProfile(
    symbol: string,
    exchange: Exchange
  ): Promise<CompanyProfile> {
    const normalized = symbol.trim().toUpperCase();
    const data = await this.requestJson<TwelveDataProfileResponse>("/profile", {
      symbol: this.toVendorSymbol(normalized, exchange),
    });

    return {
      symbol: normalized,
      name: data.name ?? normalized,
      exchange,
      sector: data.sector ?? null,
      industry: data.industry ?? null,
      currency: "INR",
      description: data.description ?? null,
      freshness: "historical",
      updatedAt: new Date().toISOString(),
    };
  }

  async getMarketMovers(): Promise<MarketMoversResult> {
    return {
      supported: false,
      gainers: [],
      losers: [],
      freshness: "delayed",
      updatedAt: new Date().toISOString(),
      reason:
        "The configured provider (Twelve Data) does not expose an NSE/BSE top gainers & losers feed.",
    };
  }
}
