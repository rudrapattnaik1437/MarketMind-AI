import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatResearchContextPrompt } from "../analyst-prompt";
import { buildAIResearchContext } from "../context-builder";
import { extractStockSymbols } from "../symbol-extractor";
import { computeTechnicalSummary } from "../../indicators/technical";
import { getDemoCandles } from "../../market-data/demo-data";

describe("AI Stock Analyst Grounding & Technicals", () => {
  it("extractStockSymbols recognizes explicit NSE/BSE tickers, bare tickers, and company aliases", () => {
    const q1 = extractStockSymbols("Analyze RELIANCE and BSE:TCS");
    assert.deepEqual(q1, [
      { symbol: "BSE" === "BSE" ? "TCS" : "TCS", exchange: "BSE" },
      { symbol: "RELIANCE", exchange: "NSE" },
    ]);

    const q2 = extractStockSymbols("Compare Tata Motors and HDFC Bank");
    assert.equal(q2.some((s) => s.symbol === "TATAMOTORS"), true);
    assert.equal(q2.some((s) => s.symbol === "HDFCBANK"), true);
  });

  it("computeTechnicalSummary computes RSI, MACD, SMA, support, and resistance", () => {
    const candles = getDemoCandles("RELIANCE", "3M");
    const summary = computeTechnicalSummary(candles);

    assert.equal(summary.candleCount, candles.length);
    assert.ok(summary.sma20 !== null);
    assert.ok(summary.sma50 !== null);
    assert.ok(summary.rsi14 !== null && summary.rsi14 >= 0 && summary.rsi14 <= 100);
    assert.ok(summary.macd !== null);
    assert.ok(summary.support !== null && summary.resistance !== null);
    assert.ok(summary.resistance >= summary.support);
  });

  it("buildAIResearchContext fetches structured data, technicals, and source timestamps", async () => {
    const ctx = await buildAIResearchContext([
      { symbol: "RELIANCE", exchange: "NSE" },
    ]);

    assert.equal(ctx.stocks.length, 1);
    assert.equal(ctx.stocks[0].symbol, "RELIANCE");
    assert.ok(ctx.stocks[0].quote !== null);
    assert.ok(ctx.stocks[0].technical !== null);
    assert.ok(ctx.sources.length >= 2);

    const prompt = formatResearchContextPrompt(ctx);
    assert.ok(prompt.includes("RELIANCE"));
    assert.ok(prompt.includes("rsi14"));
    assert.ok(prompt.includes("Data Availability Notes"));
  });
});
