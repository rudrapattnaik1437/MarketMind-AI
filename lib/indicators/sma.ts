import type { OHLCVCandle } from "@/types/market";

export interface IndicatorPoint {
  time: string | number;
  value: number;
}

/** Compute Simple Moving Average (SMA) over closing prices. */
export function calculateSMA(
  candles: OHLCVCandle[],
  period: number
): IndicatorPoint[] {
  if (period <= 0 || candles.length < period) {
    return [];
  }

  const result: IndicatorPoint[] = [];
  let rollingSum = 0;

  for (let i = 0; i < candles.length; i++) {
    rollingSum += candles[i].close;
    if (i >= period) {
      rollingSum -= candles[i - period].close;
    }
    if (i >= period - 1) {
      result.push({
        time: candles[i].time,
        value: Number((rollingSum / period).toFixed(2)),
      });
    }
  }

  return result;
}
