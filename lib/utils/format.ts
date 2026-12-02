import type { Exchange } from "@/types/market";

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const compactNumberFormatter = new Intl.NumberFormat("en-IN", {
  notation: "compact",
  maximumFractionDigits: 2,
});

/** Format a numeric value in Indian Rupees (e.g. ₹1,24,500.00). */
export function formatINR(value: number): string {
  return inrFormatter.format(value);
}

/** Format large numbers using Indian numbering system (Lakhs / Crores via en-IN). */
export function formatCompactNumber(value: number): string {
  return compactNumberFormatter.format(value);
}

/** Format a signed percentage change (e.g. +1.45% or -0.82%). */
export function formatPercentChange(value: number): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

/** Build a canonical exchange-qualified ticker (e.g. NSE:RELIANCE). */
export function formatTicker(symbol: string, exchange: Exchange = "NSE"): string {
  return `${exchange}:${symbol.trim().toUpperCase()}`;
}
