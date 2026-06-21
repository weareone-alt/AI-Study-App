import type { AICompletionRequest, AICompletionResponse } from "./ai-types";

export type AIProviderName = "anthropic" | "openai";

export interface AIProvider {
  complete(request: AICompletionRequest): Promise<AICompletionResponse>;
}

let activeProvider: AIProvider | null = null;

export function setAIProvider(provider: AIProvider) {
  activeProvider = provider;
}

export async function resolveProvider(): Promise<void> {
  const providerName =
    (process.env.AI_PROVIDER as AIProviderName | undefined) ?? "anthropic";
  const model = process.env.AI_MODEL;

  switch (providerName) {
    case "anthropic": {
      const apiKey = process.env.ANTHROPIC_API_KEY;
      if (!apiKey) {
        throw new Error(
          "AI_PROVIDER is set to 'anthropic' but ANTHROPIC_API_KEY is missing. Add it to your .env.local file."
        );
      }
      const { createAnthropicProvider } = await import("./providers/anthropic");
      activeProvider = createAnthropicProvider(apiKey, model);
      break;
    }
    case "openai": {
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) {
        throw new Error(
          "AI_PROVIDER is set to 'openai' but OPENAI_API_KEY is missing. Add it to your .env.local file."
        );
      }
      const { createOpenAIProvider } = await import("./providers/openai");
      activeProvider = createOpenAIProvider(apiKey, model);
      break;
    }
    default:
      throw new Error(
        `Unknown AI_PROVIDER '${providerName}'. Allowed values: 'anthropic', 'openai'.`
      );
  }
}

export async function complete(
  request: AICompletionRequest
): Promise<AICompletionResponse> {
  if (!activeProvider) {
    await resolveProvider();
  }
  return activeProvider!.complete(request);
}
