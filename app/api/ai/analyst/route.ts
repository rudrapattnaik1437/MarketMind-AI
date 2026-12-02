import { NextRequest, NextResponse } from "next/server";
import {
  AI_ANALYST_SYSTEM_INSTRUCTION,
  formatResearchContextPrompt,
} from "@/lib/ai/analyst-prompt";
import { buildAIResearchContext } from "@/lib/ai/context-builder";
import { DEFAULT_GEMINI_MODEL, getGeminiClient } from "@/lib/ai/gemini";
import { extractStockSymbols } from "@/lib/ai/symbol-extractor";

interface ChatMessageInput {
  role: "user" | "assistant";
  content: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      messages?: ChatMessageInput[];
    };

    const messages = body.messages ?? [];
    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "At least one user message is required." },
        { status: 400 }
      );
    }

    const latestUserMessage = [...messages]
      .reverse()
      .find((m) => m.role === "user")?.content;

    if (!latestUserMessage || !latestUserMessage.trim()) {
      return NextResponse.json(
        { error: "User message cannot be empty." },
        { status: 400 }
      );
    }

    // Check GEMINI_API_KEY before running analysis
    let aiClient;
    try {
      aiClient = getGeminiClient();
    } catch (err) {
      return NextResponse.json(
        {
          error:
            err instanceof Error
              ? err.message
              : "GEMINI_API_KEY is not configured on the server.",
          code: "MISSING_GEMINI_KEY",
        },
        { status: 503 }
      );
    }

    // Recognize symbols in the latest message; fallback to earlier conversation context
    let recognizedSymbols = extractStockSymbols(latestUserMessage);
    if (recognizedSymbols.length === 0) {
      const combinedHistory = messages.map((m) => m.content).join(" ");
      recognizedSymbols = extractStockSymbols(combinedHistory);
    }

    const clientKey =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";

    const context = await buildAIResearchContext(recognizedSymbols, clientKey);
    const contextPrompt = formatResearchContextPrompt(context);

    const conversationHistory = messages
      .slice(-8)
      .map(
        (m) =>
          `${m.role === "user" ? "User" : "Assistant"}: ${m.content.trim()}`
      )
      .join("\n\n");

    const fullPrompt = `${contextPrompt}\n\n### CONVERSATION\n${conversationHistory}\n\nProvide a grounded, well-structured response following the required format.`;

    const response = await aiClient.models.generateContent({
      model: DEFAULT_GEMINI_MODEL,
      contents: fullPrompt,
      config: {
        systemInstruction: AI_ANALYST_SYSTEM_INSTRUCTION,
        temperature: 0.2,
      },
    });

    const reply = response.text?.trim();
    if (!reply) {
      return NextResponse.json(
        { error: "Gemini returned an empty response." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      reply,
      recognizedSymbols,
      sources: context.sources,
      dataMode: context.dataMode,
      provider: context.provider,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to generate AI analysis.";
    return NextResponse.json(
      { error: message, code: "AI_ANALYST_ERROR" },
      { status: 502 }
    );
  }
}
