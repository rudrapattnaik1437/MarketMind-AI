"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bot,
  Database,
  Loader2,
  MessageSquarePlus,
  Send,
  ShieldAlert,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import { MarkdownRenderer } from "@/components/ai/markdown-renderer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { AISourceReference } from "@/lib/ai/context-builder";
import {
  extractStockSymbols,
  type RecognizedSymbol,
} from "@/lib/ai/symbol-extractor";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  recognizedSymbols?: RecognizedSymbol[];
  sources?: AISourceReference[];
  dataMode?: "live" | "demo";
  createdAt: string;
}

interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: string;
}

const SUGGESTED_QUESTIONS = [
  "Analyze RELIANCE.",
  "Compare TCS and INFY.",
  "Explain why this stock moved today.",
  "Analyze the company's financial health.",
  "Explain the latest quarterly results.",
  "What are the major risks associated with this company?",
];

const STORAGE_KEY = "marketmind_ai_conversations_v1";

function createNewConversation(id = "conv-1"): Conversation {
  return {
    id,
    title: "New Research Session",
    messages: [],
    updatedAt: "",
  };
}

function loadInitialConversations(): Conversation[] {
  if (typeof window === "undefined") {
    return [createNewConversation("conv-initial")];
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Conversation[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage errors
  }
  return [createNewConversation("conv-initial")];
}

export function AIAnalystClient() {
  const [conversations, setConversations] = useState<Conversation[]>(
    loadInitialConversations
  );
  const [activeId, setActiveId] = useState<string>(
    () => conversations[0]?.id ?? "conv-initial"
  );
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const idCounterRef = useRef(1);

  // Persist conversations to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    } catch {
      // Ignore storage quota errors
    }
  }, [conversations]);

  const activeConversation = useMemo(
    () =>
      conversations.find((c) => c.id === activeId) ?? conversations[0],
    [conversations, activeId]
  );

  const liveRecognizedSymbols = useMemo(
    () => extractStockSymbols(input),
    [input]
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConversation?.messages.length, isLoading]);

  const handleNewConversation = () => {
    idCounterRef.current += 1;
    const fresh = createNewConversation(`conv-${idCounterRef.current}`);
    setConversations((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setError(null);
  };

  const handleDeleteConversation = (id: string) => {
    setConversations((prev) => {
      const remaining = prev.filter((c) => c.id !== id);
      if (remaining.length === 0) {
        idCounterRef.current += 1;
        const fresh = createNewConversation(`conv-${idCounterRef.current}`);
        setActiveId(fresh.id);
        return [fresh];
      }
      if (activeId === id) {
        setActiveId(remaining[0].id);
      }
      return remaining;
    });
  };

  const sendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? input).trim();
    if (!content || isLoading || !activeConversation) return;

    setError(null);
    if (!textOverride) setInput("");

    idCounterRef.current += 1;
    const recognizedInPrompt = extractStockSymbols(content);
    const userMessage: ChatMessage = {
      id: `msg-${idCounterRef.current}`,
      role: "user",
      content,
      recognizedSymbols: recognizedInPrompt,
      createdAt: new Date().toISOString(),
    };

    const nextMessages = [...activeConversation.messages, userMessage];
    const nextTitle =
      activeConversation.messages.length === 0
        ? content.slice(0, 42) + (content.length > 42 ? "..." : "")
        : activeConversation.title;

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation.id
          ? {
              ...c,
              title: nextTitle,
              messages: nextMessages,
              updatedAt: new Date().toISOString(),
            }
          : c
      )
    );

    setIsLoading(true);

    try {
      const res = await fetch("/api/ai/analyst", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error ?? `Request failed (${res.status})`);
      }

      idCounterRef.current += 1;
      const assistantMessage: ChatMessage = {
        id: `msg-${idCounterRef.current}-ai`,
        role: "assistant",
        content: json.reply,
        recognizedSymbols: json.recognizedSymbols ?? [],
        sources: json.sources ?? [],
        dataMode: json.dataMode,
        createdAt: json.generatedAt ?? new Date().toISOString(),
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConversation.id
            ? {
                ...c,
                messages: [...nextMessages, assistantMessage],
                updatedAt: new Date().toISOString(),
              }
            : c
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to get AI analysis."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-7.5rem)] min-h-[540px] flex-col gap-4 lg:flex-row">
      {/* Chat History Sidebar */}
      <aside className="flex w-full shrink-0 flex-col rounded-lg border border-border bg-card lg:w-72">
        <div className="flex items-center justify-between border-b border-border p-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Research Sessions
          </span>
          <Button
            type="button"
            size="xs"
            onClick={handleNewConversation}
            className="gap-1.5"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            <span>New Chat</span>
          </Button>
        </div>

        <div className="flex-1 space-y-1 overflow-y-auto p-2 max-h-40 lg:max-h-none">
          {conversations.map((conv) => {
            const isActive = conv.id === activeConversation?.id;
            return (
              <div
                key={conv.id}
                className={cn(
                  "group flex items-center justify-between gap-2 rounded-md px-2.5 py-2 text-xs transition-colors",
                  isActive
                    ? "bg-primary/15 text-primary border border-primary/30"
                    : "text-muted-foreground hover:bg-accent/50 hover:text-foreground border border-transparent"
                )}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveId(conv.id);
                    setError(null);
                  }}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="truncate font-medium">{conv.title}</div>
                  <div className="text-[10px] opacity-70">
                    {conv.messages.length} messages
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteConversation(conv.id)}
                  aria-label="Delete conversation"
                  className="opacity-0 transition-opacity group-hover:opacity-100 hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>

        <div className="border-t border-border p-3 text-[11px] text-muted-foreground">
          <div className="flex items-center gap-1.5 font-medium text-foreground/80">
            <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
            <span>Research Only</span>
          </div>
          <p className="mt-1 leading-snug">
            Not a SEBI-registered investment adviser. No buy/sell advice or
            target prices.
          </p>
        </div>
      </aside>

      {/* Main Chat Window */}
      <Card className="flex min-w-0 flex-1 flex-col overflow-hidden border-border bg-card">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/15 text-primary">
              <Bot className="h-4 w-4" />
            </span>
            <div>
              <h1 className="text-sm font-bold tracking-tight">
                AI Stock Analyst
              </h1>
              <p className="text-[11px] text-muted-foreground">
                Grounded in MarketMind NSE/BSE data &amp; technical indicators
              </p>
            </div>
          </div>

          <Badge
            variant="outline"
            className="border-primary/30 bg-primary/10 text-[10px] text-primary"
          >
            Powered by Google Gemini
          </Badge>
        </div>

        {/* Messages Area */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {activeConversation?.messages.length === 0 ? (
            <div className="mx-auto flex max-w-2xl flex-col items-center justify-center py-8 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-primary">
                <Sparkles className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-lg font-bold">
                Ask MarketMind AI about Indian Equities
              </h2>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                Recognizes NSE &amp; BSE tickers (e.g. RELIANCE, TCS, INFY,
                HDFCBANK) and grounds analysis in fetched market &amp; technical
                data.
              </p>

              <div className="mt-6 grid w-full gap-2 sm:grid-cols-2">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="rounded-md border border-border bg-background/60 px-3 py-2.5 text-left text-xs font-medium text-foreground/90 transition-colors hover:border-primary/40 hover:bg-accent/50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            activeConversation?.messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "flex gap-3",
                  msg.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                {msg.role === "assistant" && (
                  <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/15 text-primary">
                    <Bot className="h-4 w-4" />
                  </div>
                )}

                <div
                  className={cn(
                    "max-w-[85%] rounded-lg px-4 py-3",
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-background/60 text-foreground"
                  )}
                >
                  {msg.role === "user" ? (
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  ) : (
                    <MarkdownRenderer content={msg.content} />
                  )}

                  {/* Recognized Symbols */}
                  {msg.recognizedSymbols && msg.recognizedSymbols.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      {msg.recognizedSymbols.map((sym) => (
                        <Link
                          key={`${sym.exchange}:${sym.symbol}`}
                          href={`/dashboard?symbol=${encodeURIComponent(sym.symbol)}`}
                          className={cn(
                            "rounded px-1.5 py-0.5 font-mono text-[10px] font-medium transition-colors",
                            msg.role === "user"
                              ? "bg-white/20 text-white hover:bg-white/30"
                              : "bg-secondary text-secondary-foreground hover:bg-primary/20 hover:text-primary"
                          )}
                        >
                          {sym.exchange}:{sym.symbol}
                        </Link>
                      ))}
                    </div>
                  )}

                  {/* Source References */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-3 border-t border-border/70 pt-2">
                      <div className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        <Database className="h-3 w-3" />
                        <span>Sources &amp; Timestamps</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.sources.map((src, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 rounded border border-border bg-card px-2 py-0.5 text-[10px] text-muted-foreground"
                          >
                            <span className="font-medium text-foreground">
                              {src.label}
                            </span>
                            <span>·</span>
                            <span className="uppercase">{src.freshness}</span>
                            <span>·</span>
                            <span>
                              {new Date(src.updatedAt).toLocaleTimeString(
                                "en-IN",
                                { timeZone: "Asia/Kolkata" }
                              )}{" "}
                              IST
                            </span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {msg.role === "user" && (
                  <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))
          )}

          {isLoading && (
            <div className="flex items-center gap-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/15 text-primary">
                <Loader2 className="h-4 w-4 animate-spin" />
              </div>
              <div className="rounded-lg border border-border bg-background/60 px-4 py-2.5 text-xs text-muted-foreground">
                Fetching NSE/BSE market data, computing RSI/MACD, and generating
                research brief...
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <div>
                <div className="font-semibold">AI Analyst Error</div>
                <p className="mt-0.5 text-red-200/80">{error}</p>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="border-t border-border bg-background/40 p-3">
          {liveRecognizedSymbols.length > 0 && (
            <div className="mb-2 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
              <span>Recognized:</span>
              {liveRecognizedSymbols.map((sym) => (
                <Badge
                  key={`${sym.exchange}:${sym.symbol}`}
                  variant="secondary"
                  className="font-mono text-[10px]"
                >
                  {sym.exchange}:{sym.symbol}
                </Badge>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-end gap-2"
          >
            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Ask about any NSE/BSE stock (e.g. 'Analyze RELIANCE' or 'Compare TCS and INFY')..."
              className="min-h-[44px] flex-1 resize-none rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <Button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="h-10 gap-1.5 px-4"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">Analyze</span>
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
