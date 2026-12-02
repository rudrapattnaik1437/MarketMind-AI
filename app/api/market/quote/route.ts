import { NextRequest, NextResponse } from "next/server";
import { getIndianMarketSession } from "@/lib/market-data/market-hours";
import { MarketDataError } from "@/lib/market-data/provider";
import { getMarketDataService } from "@/lib/market-data/service";
import type { Exchange } from "@/types/market";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get("symbol") ?? "";
  const exchangeParam = (searchParams.get("exchange") ?? "NSE").toUpperCase();
  const exchange: Exchange = exchangeParam === "BSE" ? "BSE" : "NSE";

  const clientKey =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";

  try {
    const service = getMarketDataService();
    const quote = await service.getQuote(symbol, exchange, clientKey);

    return NextResponse.json({
      data: quote,
      dataMode: service.dataMode,
      provider: service.providerName,
      marketSession: getIndianMarketSession(),
      updatedAt: quote.updatedAt ?? new Date().toISOString(),
    });
  } catch (err) {
    if (err instanceof MarketDataError) {
      return NextResponse.json(
        {
          error: err.message,
          code: err.code,
          provider: err.provider,
        },
        { status: err.status }
      );
    }

    return NextResponse.json(
      { error: "Unexpected error fetching stock quote." },
      { status: 500 }
    );
  }
}
