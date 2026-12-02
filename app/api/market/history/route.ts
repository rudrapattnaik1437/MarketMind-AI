import { NextRequest, NextResponse } from "next/server";
import { getIndianMarketSession } from "@/lib/market-data/market-hours";
import { MarketDataError } from "@/lib/market-data/provider";
import { getMarketDataService } from "@/lib/market-data/service";
import type { ChartTimeframe, Exchange } from "@/types/market";

const VALID_TIMEFRAMES: ChartTimeframe[] = ["1D", "1W", "1M", "3M", "6M", "1Y"];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get("symbol") ?? "";
  const exchangeParam = (searchParams.get("exchange") ?? "NSE").toUpperCase();
  const exchange: Exchange = exchangeParam === "BSE" ? "BSE" : "NSE";

  const timeframeParam = (
    searchParams.get("timeframe") ?? "1M"
  ).toUpperCase() as ChartTimeframe;
  const timeframe: ChartTimeframe = VALID_TIMEFRAMES.includes(timeframeParam)
    ? timeframeParam
    : "1M";

  const clientKey =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";

  try {
    const service = getMarketDataService();
    const history = await service.getHistoricalCandles(
      symbol,
      exchange,
      timeframe,
      clientKey
    );

    return NextResponse.json({
      data: history,
      dataMode: service.dataMode,
      provider: service.providerName,
      marketSession: getIndianMarketSession(),
      updatedAt: history.updatedAt,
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
      { error: "Unexpected error fetching historical market data." },
      { status: 500 }
    );
  }
}
