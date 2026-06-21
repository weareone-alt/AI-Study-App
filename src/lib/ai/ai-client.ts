import type { AICompletionRequest, AICompletionResponse } from "./ai-types";

export type AIProviderName =
  | "anthropic"
  | "openai"
  | "gemini"
  | "groq"
  | "ollama";

export interface AIProvider {
  complete(request: AICompletionRequest): Promise<AICompletionResponse>;
}
