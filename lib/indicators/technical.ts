import type { OHLCVCandle } from "@/types/market";
import { calculateSMA } from "./sma";

export interface TechnicalSummary {
  latestClose: number;
  sma20: number | null;
  sma50: number | null;
  rsi14: number | null;
  macd: {
    macdLine: number;
    signalLine: number;
    histogram: number;
  } | null;
  support: number | null;
  resistance: number | null;
  trend: "Bullish" | "Bearish" | "Sideways" | "Insufficient Data";
  candleCount: number;
}

function calculateEMAValues(values: number[], period: number): number[] {
  if (values.length < period) return [];
  const k = 2 / (period + 1);
  const firstSma =
    values.slice(0, period).reduce((sum, v) => sum + v, 0) / period;
  const ema: number[] = [firstSma];

  for (let i = period; i < values.length; i++) {
    ema.push(values[i] * k + ema[ema.length - 1] * (1 - k));
  }
  return ema;
}

/** Compute Wilder's RSI(14) from closing prices. */
export function calculateRSI(closes: number[], period = 14): number | null {
  if (closes.length <= period) return null;

  let gains = 0;
  let losses = 0;
  for (let i = 1; i <= period; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff >= 0) gains += diff;
    else losses += Math.abs(diff);
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  for (let i = period + 1; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? Math.abs(diff) : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
  }

  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return Number((100 - 100 / (1 + rs)).toFixed(2));
}

/** Compute MACD (12, 26, 9) latest values from closing prices. */
export function calculateMACD(closes: number[]): TechnicalSummary["macd"] {
  if (closes.length < 35) return null;

  const ema12 = calculateEMAValues(closes, 12);
  const ema26 = calculateEMAValues(closes, 26);

  // Align ema12 (starts at index 11) to ema26 (starts at index 25)
  const offset = 26 - 12;
  const macdSeries: number[] = [];
  for (let i = 0; i < ema26.length; i++) {
    macdSeries.push(ema12[i + offset] - ema26[i]);
  }

  const signalSeries = calculateEMAValues(macdSeries, 9);
  if (signalSeries.length === 0) return null;

  const macdLine = macdSeries[macdSeries.length - 1];
  const signalLine = signalSeries[signalSeries.length - 1];
  const histogram = macdLine - signalLine;

  return {
    macdLine: Number(macdLine.toFixed(2)),
    signalLine: Number(signalLine.toFixed(2)),
    histogram: Number(histogram.toFixed(2)),
  };
}

/** Compute a structured technical analysis summary from OHLCV candles. */
export function computeTechnicalSummary(
  candles: OHLCVCandle[]
): TechnicalSummary {
  if (candles.length === 0) {
    return {
      latestClose: 0,
      sma20: null,
      sma50: null,
      rsi14: null,
      macd: null,
      support: null,
      resistance: null,
      trend: "Insufficient Data",
      candleCount: 0,
    };
  }

  const closes = candles.map((c) => c.close);
  const latestClose = closes[closes.length - 1];

  const sma20Arr = calculateSMA(candles, 20);
  const sma50Arr = calculateSMA(candles, 50);
  const sma20 =
    sma20Arr.length > 0 ? sma20Arr[sma20Arr.length - 1].value : null;
  const sma50 =
    sma50Arr.length > 0 ? sma50Arr[sma50Arr.length - 1].value : null;

  const rsi14 = calculateRSI(closes, 14);
  const macd = calculateMACD(closes);

  const recentWindow = candles.slice(-20);
  const support = Number(
    Math.min(...recentWindow.map((c) => c.low)).toFixed(2)
  );
  const resistance = Number(
    Math.max(...recentWindow.map((c) => c.high)).toFixed(2)
  );

  let trend: TechnicalSummary["trend"] = "Insufficient Data";
  if (sma20 !== null && sma50 !== null) {
    if (latestClose > sma20 && sma20 > sma50) trend = "Bullish";
    else if (latestClose < sma20 && sma20 < sma50) trend = "Bearish";
    else trend = "Sideways";
  } else if (sma20 !== null) {
    trend = latestClose >= sma20 ? "Bullish" : "Bearish";
  }

  return {
    latestClose,
    sma20,
    sma50,
    rsi14,
    macd,
    support,
    resistance,
    trend,
    candleCount: candles.length,
  };
}
