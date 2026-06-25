import OpenAI from "openai";

import type { AICompletionRequest, AICompletionResponse } from "../ai-types";
import type { AIProvider } from "../ai-client";

const DEFAULT_MODEL = "gpt-4.1-mini";

export function createOpenAIProvider(
  apiKey: string,
  model?: string
): AIProvider {
  const defaultModel = model || DEFAULT_MODEL;
  const client = new OpenAI({ apiKey });

  return {
    async complete(
      request: AICompletionRequest
    ): Promise<AICompletionResponse> {
      const response = await client.responses.create({
        model: request.model || defaultModel,
        instructions: request.systemPrompt,
        input: request.userPrompt,
        max_output_tokens: request.maxTokens,
      });

      const text = response.output_text;
      if (!text) throw new Error("OpenAI returned an empty response.");
      return { text };
    },
  };
}
