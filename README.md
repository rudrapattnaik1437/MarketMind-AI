# MarketMind AI

AI-powered Indian stock market (NSE & BSE) research, charting, and portfolio intelligence web application.

## Tech Stack

- **Framework:** Next.js (App Router) + TypeScript
- **Styling & UI:** Tailwind CSS v4 + shadcn/ui + Lucide icons
- **Charts:** TradingView Lightweight Charts
- **Database & Auth:** Supabase (PostgreSQL + `@supabase/ssr`)
- **AI:** Google Gemini API (`@google/genai`, server-only)

## Project Structure

```text
app/
  dashboard/       # Market overview & benchmark indices
  stocks/          # NSE & BSE stock search & detail views
  screener/        # Fundamental & technical screener
  analysis/        # Deep-dive financial & technical analysis
  portfolio/       # Portfolio & P&L tracking
  news/            # Indian equity news & filings
  ai-analyst/      # Gemini-powered research assistant
  settings/        # Account & data source preferences
  api/             # Server-side Route Handlers (e.g., /api/health)
components/
  layout/          # Responsive AppShell (sidebar + topbar)
  dashboard/       # Dashboard cards & module placeholders
  charts/          # TradingView Lightweight Charts components
  stocks/          # Stock-specific UI components
  ai/              # AI Analyst UI components
  portfolio/       # Portfolio UI components
  ui/              # shadcn/ui primitives
lib/
  supabase/        # Browser & server Supabase clients
  ai/              # Server-only Gemini client
  market-data/     # Market constants & data-provider helpers
  indicators/      # Technical indicator calculations (e.g., SMA)
  utils/           # Formatting (INR, percentages, tickers)
types/             # Shared TypeScript interfaces
public/            # Static assets
```

## Getting Started

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Configure environment variables:**

   Copy `.env.example` to `.env.local` and fill in your credentials:

   ```bash
   cp .env.example .env.local
   ```

   - `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY`: From your Supabase project settings.
   - `SUPABASE_SERVICE_ROLE_KEY`: Server-only Supabase key (never expose in client components).
   - `GEMINI_API_KEY`: Server-only Google Gemini API key.
   - `MARKET_DATA_API_KEY`: Optional market data provider key.

3. **Run the development server:**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Build & Lint:**

   ```bash
   npm run lint
   npm run build
   ```
