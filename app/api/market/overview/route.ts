import { NextRequest, NextResponse } from "next/server";
import { MarketDataError } from "@/lib/market-data/provider";
import { getMarketDataService } from "@/lib/market-data/service";

export async function GET(request: NextRequest) {
  const clientKey =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";

  try {
    const service = getMarketDataService();
    const overview = await service.getMarketOverview(clientKey);
    return NextResponse.json(overview);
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
      { error: "Unexpected error fetching market overview." },
      { status: 500 }
    );
  }
}
