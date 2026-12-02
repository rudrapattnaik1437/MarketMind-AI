import { NextResponse } from "next/server";
import { getIndianMarketSession } from "@/lib/market-data/market-hours";

export async function GET() {
  const hasMarketKey = Boolean(process.env.MARKET_DATA_API_KEY?.trim());
  const requestedProvider = (
    process.env.MARKET_DATA_PROVIDER ?? "twelvedata"
  ).trim();

  return NextResponse.json({
    status: "ok",
    app: "MarketMind AI",
    timestamp: new Date().toISOString(),
    marketSession: getIndianMarketSession(),
    services: {
      supabaseConfigured: Boolean(
        process.env.NEXT_PUBLIC_SUPABASE_URL &&
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      ),
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      marketDataConfigured: hasMarketKey,
      marketDataMode: hasMarketKey ? "live" : "demo",
      marketDataProvider: hasMarketKey ? requestedProvider : "demo",
    },
  });
}
