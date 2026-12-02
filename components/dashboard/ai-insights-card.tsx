import Link from "next/link";
import { ArrowRight, Bot, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { AIMarketInsight } from "@/types/market";

interface AIInsightsCardProps {
  insights: AIMarketInsight[];
  onSelectSymbol?: (symbol: string) => void;
}

export function AIInsightsCard({
  insights,
  onSelectSymbol,
}: AIInsightsCardProps) {
  return (
    <Card className="flex flex-col border-border bg-card">
      <CardHeader className="flex flex-row items-start justify-between gap-2 pb-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/15 text-primary">
              <Bot className="h-3.5 w-3.5" />
            </span>
            <CardTitle className="text-base font-semibold">
              AI Market Insights
            </CardTitle>
          </div>
          <CardDescription className="text-xs">
            Automated market summaries &amp; notable NSE/BSE movements
          </CardDescription>
        </div>

        <Badge
          variant="outline"
          className="border-primary/30 bg-primary/10 text-[10px] text-primary"
        >
          DEMO INSIGHTS
        </Badge>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-4">
        {insights.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            No AI insights generated yet.
          </div>
        ) : (
          <div className="space-y-3">
            {insights.map((insight) => (
              <div
                key={insight.id}
                className="rounded-md border border-border/80 bg-background/50 p-3 transition-colors hover:border-primary/30"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                    <span className="text-xs font-semibold text-foreground">
                      {insight.title}
                    </span>
                  </div>
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[10px] capitalize",
                      insight.sentiment === "bullish" &&
                        "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
                      insight.sentiment === "bearish" &&
                        "border-red-500/30 bg-red-500/10 text-red-400",
                      insight.sentiment === "neutral" &&
                        "border-border text-muted-foreground"
                    )}
                  >
                    {insight.sentiment}
                  </Badge>
                </div>

                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {insight.summary}
                </p>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1">
                    {insight.relatedSymbols.map((sym) => (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => onSelectSymbol?.(sym)}
                        className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-medium text-secondary-foreground transition-colors hover:bg-primary/20 hover:text-primary"
                      >
                        {sym}
                      </button>
                    ))}
                  </div>
                  <span className="text-[10px] text-muted-foreground">
                    {insight.timestamp}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        <Link
          href="/ai-analyst"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "w-full gap-1.5"
          )}
        >
          <span>Open AI Stock Analyst</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </CardContent>
    </Card>
  );
}
