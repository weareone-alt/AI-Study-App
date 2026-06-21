import Anthropic from "@anthropic-ai/sdk";

import type { AICompletionRequest, AICompletionResponse } from "../ai-types";
import type { AIProvider } from "../ai-client";

const DEFAULT_MODEL = "claude-haiku-4-5-20251001";

export function createAnthropicProvider(
  apiKey: string,
  model?: string
): AIProvider {
  const defaultModel = model || DEFAULT_MODEL;
  const client = new Anthropic({ apiKey });

  return {
    async complete(
      request: AICompletionRequest
    ): Promise<AICompletionResponse> {
      const response = await client.messages.create({
        model: request.model || defaultModel,
        max_tokens: request.maxTokens,
        system: request.systemPrompt,
        messages: [{ role: "user", content: request.userPrompt }],
      });

      const block = response.content[0];
      if (!block || block.type !== "text") {
        throw new Error("Unexpected response format from Anthropic API.");
      }

      return { text: block.text };
    },
  };
}
