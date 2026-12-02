import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    app: "MarketMind AI",
    timestamp: new Date().toISOString(),
    services: {
      supabaseConfigured: Boolean(
        process.env.NEXT_PUBLIC_SUPABASE_URL &&
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      ),
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    },
  });
}
