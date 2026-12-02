import type { Exchange } from "@/types/market";

export interface RecognizedSymbol {
  symbol: string;
  exchange: Exchange;
}

const KNOWN_NSE_SYMBOLS = new Set([
  "RELIANCE",
  "TCS",
  "HDFCBANK",
  "INFY",
  "ICICIBANK",
  "TATAMOTORS",
  "BHARTIARTL",
  "SBIN",
  "WIPRO",
  "ASIANPAINT",
  "SUNPHARMA",
  "ITC",
  "LT",
  "AXISBANK",
  "MARUTI",
  "HINDUNILVR",
  "BAJFINANCE",
  "KOTAKBANK",
  "NTPC",
  "ONGC",
  "POWERGRID",
  "TITAN",
  "ULTRACEMCO",
  "ADANIENT",
  "ADANIPORTS",
]);

const COMPANY_ALIASES: Array<{ pattern: RegExp; symbol: string }> = [
  { pattern: /\breliance\b/i, symbol: "RELIANCE" },
  { pattern: /\binfosys\b/i, symbol: "INFY" },
  { pattern: /\btata\s+consultancy\b/i, symbol: "TCS" },
  { pattern: /\bhdfc\s+bank\b/i, symbol: "HDFCBANK" },
  { pattern: /\bicici\s+bank\b/i, symbol: "ICICIBANK" },
  { pattern: /\btata\s+motors\b/i, symbol: "TATAMOTORS" },
  { pattern: /\bbharti\s+airtel\b|\bairtel\b/i, symbol: "BHARTIARTL" },
  { pattern: /\bstate\s+bank\b|\bsbi\b/i, symbol: "SBIN" },
  { pattern: /\bwipro\b/i, symbol: "WIPRO" },
  { pattern: /\basian\s+paints\b/i, symbol: "ASIANPAINT" },
  { pattern: /\bsun\s+pharma\b/i, symbol: "SUNPHARMA" },
  { pattern: /\baxis\s+bank\b/i, symbol: "AXISBANK" },
];

/**
 * Extract NSE/BSE stock symbols from a user query or conversation history.
 * Supports explicit exchange prefixes (e.g. NSE:RELIANCE, BSE:TCS),
 * known NSE tickers, and common company names.
 */
export function extractStockSymbols(text: string): RecognizedSymbol[] {
  const found = new Map<string, RecognizedSymbol>();

  // 1. Explicit NSE:SYMBOL or BSE:SYMBOL
  const qualifiedRegex = /\b(NSE|BSE):([A-Z0-9&-]{2,20})\b/gi;
  let match: RegExpExecArray | null;
  while ((match = qualifiedRegex.exec(text)) !== null) {
    const exchange = match[1].toUpperCase() as Exchange;
    const symbol = match[2].toUpperCase();
    found.set(`${exchange}:${symbol}`, { symbol, exchange });
  }

  // 2. Direct ticker tokens (case-insensitive for known symbols)
  const tokenRegex = /\b([A-Za-z][A-Za-z0-9&-]{1,14})\b/g;
  while ((match = tokenRegex.exec(text)) !== null) {
    const candidate = match[1].toUpperCase();
    if (KNOWN_NSE_SYMBOLS.has(candidate)) {
      const key = `NSE:${candidate}`;
      if (!found.has(key) && !found.has(`BSE:${candidate}`)) {
        found.set(key, { symbol: candidate, exchange: "NSE" });
      }
    }
  }

  // 3. Company name aliases
  for (const alias of COMPANY_ALIASES) {
    if (alias.pattern.test(text)) {
      const key = `NSE:${alias.symbol}`;
      if (!found.has(key) && !found.has(`BSE:${alias.symbol}`)) {
        found.set(key, { symbol: alias.symbol, exchange: "NSE" });
      }
    }
  }

  return Array.from(found.values()).slice(0, 5);
}
