import { NextRequest, NextResponse } from "next/server";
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
    const profile = await service.getCompanyProfile(symbol, exchange, clientKey);

    return NextResponse.json({
      data: profile,
      dataMode: service.dataMode,
      provider: service.providerName,
      updatedAt: profile.updatedAt,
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
      { error: "Unexpected error fetching company profile." },
      { status: 500 }
    );
  }
}
