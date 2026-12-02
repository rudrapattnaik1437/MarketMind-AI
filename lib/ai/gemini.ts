import { GoogleGenAI } from "@google/genai";

/**
 * Server-only Google Gemini client factory.
 * Never import or call this from Client Components.
 */
export function getGeminiClient(): GoogleGenAI {
  if (typeof window !== "undefined") {
    throw new Error("getGeminiClient() must only be called on the server.");
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY environment variable.");
  }

  return new GoogleGenAI({ apiKey });
}

export const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";
