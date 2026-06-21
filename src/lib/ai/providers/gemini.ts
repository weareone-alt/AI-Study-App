import { GoogleGenAI } from "@google/genai";

import type { AICompletionRequest, AICompletionResponse } from "../ai-types";
import type { AIProvider } from "../ai-client";

const DEFAULT_MODEL = "gemini-2.0-flash";

export function createGeminiProvider(
  apiKey: string,
  model?: string
): AIProvider {
  const defaultModel = model || DEFAULT_MODEL;
  const client = new GoogleGenAI({ apiKey });

  return {
    async complete(
      request: AICompletionRequest
    ): Promise<AICompletionResponse> {
      const response = await client.models.generateContent({
        model: request.model || defaultModel,
        contents: request.userPrompt,
        config: {
          systemInstruction: request.systemPrompt,
          maxOutputTokens: request.maxTokens,
        },
      });

      const text = response.text;
      if (!text) {
        throw new Error("Empty response from Gemini API.");
      }

      return { text };
    },
  };
}
