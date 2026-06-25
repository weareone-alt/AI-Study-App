import Groq from "groq-sdk";

import type { AICompletionRequest, AICompletionResponse, RateLimitInfo } from "../ai-types";
import type { AIProvider } from "../ai-client";

const DEFAULT_MODEL = "llama-3.3-70b-versatile";

function parseRateLimit(headers: Headers): RateLimitInfo | undefined {
  const requestsLimit = headers.get("x-ratelimit-limit-requests");
  const requestsRemaining = headers.get("x-ratelimit-remaining-requests");
  const tokensLimit = headers.get("x-ratelimit-limit-tokens");
  const tokensRemaining = headers.get("x-ratelimit-remaining-tokens");

  if (!requestsLimit && !tokensLimit) return undefined;

  return {
    requestsLimit: requestsLimit ? parseInt(requestsLimit, 10) : undefined,
    requestsRemaining: requestsRemaining ? parseInt(requestsRemaining, 10) : undefined,
    tokensLimit: tokensLimit ? parseInt(tokensLimit, 10) : undefined,
    tokensRemaining: tokensRemaining ? parseInt(tokensRemaining, 10) : undefined,
    requestsReset: headers.get("x-ratelimit-reset-requests") ?? undefined,
    tokensReset: headers.get("x-ratelimit-reset-tokens") ?? undefined,
  };
}

export function createGroqProvider(apiKey: string, model?: string): AIProvider {
  const defaultModel = model || DEFAULT_MODEL;
  const client = new Groq({ apiKey });

  return {
    async complete(
      request: AICompletionRequest
    ): Promise<AICompletionResponse> {
      const { data: response, response: raw } = await client.chat.completions
        .create({
          model: request.model || defaultModel,
          max_tokens: request.maxTokens,
          messages: [
            { role: "system", content: request.systemPrompt },
            { role: "user", content: request.userPrompt },
          ],
        })
        .withResponse();

      const text = response.choices[0]?.message?.content;
      if (!text) {
        throw new Error("Empty response from Groq API.");
      }

      const rateLimit = parseRateLimit(raw.headers);
      return { text, rateLimit };
    },
  };
}
