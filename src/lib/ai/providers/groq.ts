import Groq from "groq-sdk";

import type { AICompletionRequest, AICompletionResponse } from "../ai-types";
import type { AIProvider } from "../ai-client";

const DEFAULT_MODEL = "llama-3.3-70b-versatile";

export function createGroqProvider(apiKey: string, model?: string): AIProvider {
  const defaultModel = model || DEFAULT_MODEL;
  const client = new Groq({ apiKey });

  return {
    async complete(
      request: AICompletionRequest
    ): Promise<AICompletionResponse> {
      const response = await client.chat.completions.create({
        model: request.model || defaultModel,
        max_tokens: request.maxTokens,
        messages: [
          { role: "system", content: request.systemPrompt },
          { role: "user", content: request.userPrompt },
        ],
      });

      const text = response.choices[0]?.message?.content;
      if (!text) {
        throw new Error("Empty response from Groq API.");
      }

      return { text };
    },
  };
}
