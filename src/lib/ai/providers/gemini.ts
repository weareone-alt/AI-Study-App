import { GoogleGenAI } from "@google/genai";

import type {
  AICompletionRequest,
  AICompletionResponse,
  RateLimitInfo,
} from "../ai-types";
import type { AIProvider } from "../ai-client";

const DEFAULT_MODEL = "gemini-2.0-flash-lite";

const DEFAULT_LIMITS = { rpm: 15, tpm: 1000000, rpd: 1500 };

const GEMINI_FREE_LIMITS: Record<string, { rpm: number; tpm: number; rpd: number }> = {
  "gemini-2.0-flash-lite": { rpm: 30, tpm: 1000000, rpd: 1500 },
  "gemini-2.0-flash": DEFAULT_LIMITS,
  "gemini-1.5-flash-latest": DEFAULT_LIMITS,
};

export function createGeminiProvider(
  apiKey: string,
  model?: string
): AIProvider {
  const defaultModel = model || DEFAULT_MODEL;
  let requestsUsed = 0;
  let lastResetMinute = Date.now();

  return {
    async complete(
      request: AICompletionRequest
    ): Promise<AICompletionResponse> {
      const modelId = request.model || defaultModel;

      const now = Date.now();
      if (now - lastResetMinute >= 60_000) {
        requestsUsed = 0;
        lastResetMinute = now;
      }

      try {
        const client = new GoogleGenAI({ apiKey });
        const response = await client.models.generateContent({
          model: modelId,
          contents: request.userPrompt,
          config: {
            systemInstruction: request.systemPrompt,
            maxOutputTokens: request.maxTokens,
            temperature: 0.7,
          },
        });

        const text = response.text;
        if (!text) {
          throw new Error("Empty response from Gemini API.");
        }

        requestsUsed++;

        const limits = GEMINI_FREE_LIMITS[modelId] ?? DEFAULT_LIMITS;
        const rateLimit: RateLimitInfo = {
          requestsLimit: limits.rpm,
          requestsRemaining: Math.max(0, limits.rpm - requestsUsed),
          tokensLimit: limits.tpm,
          tokensRemaining: limits.tpm,
          requestsReset: `${Math.ceil((60_000 - (Date.now() - lastResetMinute)) / 1000)}s`,
        };

        return { text, rateLimit };
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);

        if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
          throw new Error(
            `Gemini rate limit hit. Wait 1 minute and try again. (${msg.slice(0, 100)})`
          );
        }
        if (msg.includes("quota")) {
          throw new Error(
            `Gemini quota exceeded. Check your API key billing at aistudio.google.com. (${msg.slice(0, 100)})`
          );
        }
        if (
          msg.includes("401") ||
          msg.includes("UNAUTHENTICATED") ||
          msg.includes("invalid authentication")
        ) {
          throw new Error(
            "Invalid Gemini API key. Get a free key at aistudio.google.com/apikey"
          );
        }
        throw error;
      }
    },
  };
}
